<script setup>
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CalendarDays,
  ClipboardList,
  LogOut,
  Music,
  RotateCcw,
  Send,
  ShieldCheck,
  TrendingUp,
} from '@lucide/vue';
import { computed, onMounted, reactive, ref } from 'vue';

const accounts = [
  { name: 'Mahasiswa Demo', nrp: '5325600025', email: 'mahasiswa@pens.ac.id', password: 'password', role: 'mahasiswa' },
  { name: 'Konselor PENS', nrp: 'ADMIN001', email: 'konselor@pens.ac.id', password: 'password', role: 'konselor' },
];

const questions = [
  'Dalam sebulan terakhir, seberapa sering kamu merasa terganggu karena sesuatu yang terjadi secara tidak terduga?',
  'Seberapa sering kamu merasa tidak mampu mengontrol hal-hal penting dalam hidupmu?',
  'Seberapa sering kamu merasa gugup dan tertekan?',
  'Seberapa sering kamu merasa yakin mampu menangani masalah pribadi?',
  'Seberapa sering kamu merasa segala sesuatu berjalan sesuai keinginanmu?',
  'Seberapa sering kamu merasa tidak mampu menyelesaikan semua hal yang harus kamu lakukan?',
  'Seberapa sering kamu mampu mengendalikan gangguan dalam hidupmu?',
  'Seberapa sering kamu merasa berada di atas kendali keadaan?',
  'Seberapa sering kamu marah karena hal-hal di luar kendalimu?',
  'Seberapa sering kamu merasa kesulitan menumpuk begitu tinggi sehingga kamu tidak dapat mengatasinya?',
];

const lifestyle = [
  { key: 'sleep_hours', title: 'Berapa jam kamu tidur semalam?', min: 3, max: 10, suffix: 'jam' },
  { key: 'task_intensity', title: 'Seberapa padat tugasmu hari ini?', min: 1, max: 10, suffix: '/10' },
  { key: 'fitness_level', title: 'Seberapa bugar tubuhmu hari ini?', min: 1, max: 5, suffix: '/5' },
];

const trainingData = [
  [[0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 8, 3, 4], 'Rendah'],
  [[1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 7, 4, 4], 'Rendah'],
  [[0, 0, 1, 1, 1, 0, 1, 0, 1, 1, 8, 2, 5], 'Rendah'],
  [[2, 2, 2, 2, 1, 2, 1, 2, 2, 2, 6, 6, 3], 'Sedang'],
  [[2, 3, 2, 2, 2, 2, 2, 2, 3, 2, 6, 7, 3], 'Sedang'],
  [[1, 2, 3, 2, 2, 1, 2, 2, 2, 3, 5, 7, 2], 'Sedang'],
  [[3, 3, 4, 3, 3, 3, 3, 3, 4, 3, 5, 8, 2], 'Tinggi'],
  [[4, 3, 4, 4, 3, 4, 3, 4, 4, 4, 4, 9, 1], 'Tinggi'],
  [[3, 4, 3, 4, 4, 3, 4, 3, 3, 4, 3, 10, 1], 'Tinggi'],
];

const min = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1, 1];
const max = [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 10, 10, 5];
const answerLabels = ['Tidak pernah', 'Hampir tidak pernah', 'Kadang-kadang', 'Cukup sering', 'Sangat sering'];

const currentUser = ref(null);
const view = ref('welcome');
const login = reactive({ login: '', password: '', error: '' });
const step = ref(0);
const result = ref(null);
const assessments = ref([]);
const form = reactive({
  answers: Array(10).fill(null),
  sleep_hours: 7,
  task_intensity: 5,
  fitness_level: 3,
});

const totalSteps = computed(() => questions.length + lifestyle.length);
const isQuestion = computed(() => step.value < questions.length);
const lifestyleStep = computed(() => lifestyle[step.value - questions.length]);
const progress = computed(() => Math.round(((step.value + 1) / totalSteps.value) * 100));
const canContinue = computed(() => (isQuestion.value ? form.answers[step.value] !== null : true));
const latest = computed(() => assessments.value[0] ?? null);
const distribution = computed(() => ({
  Rendah: assessments.value.filter(item => item.stress_level === 'Rendah').length,
  Sedang: assessments.value.filter(item => item.stress_level === 'Sedang').length,
  Tinggi: assessments.value.filter(item => item.stress_level === 'Tinggi').length,
}));
const averagePss = computed(() => {
  if (!assessments.value.length) return 0;
  const total = assessments.value.reduce((sum, item) => sum + item.pss_score, 0);
  return Math.round(total / assessments.value.length);
});
const statusTone = computed(() => {
  if (!latest.value) return 'Mulai dari satu assessment singkat untuk membaca kondisi hari ini.';
  if (latest.value.stress_level === 'Rendah') return 'Kondisimu terlihat stabil. Pertahankan ritme tidur, makan, dan jeda belajar yang sudah membantu.';
  if (latest.value.stress_level === 'Sedang') return 'Ada sinyal tekanan yang perlu dikelola. Pilih satu prioritas tugas dan ambil jeda napas sebelum lanjut.';
  return 'Tekananmu sedang tinggi. Kurangi beban sementara dan hubungi orang tepercaya bila perasaan ini terus menetap.';
});

onMounted(() => {
  const savedUser = localStorage.getItem('mindcare_user');
  const savedAssessments = localStorage.getItem('mindcare_assessments');
  if (savedUser) currentUser.value = JSON.parse(savedUser);
  if (savedAssessments) assessments.value = JSON.parse(savedAssessments);
  view.value = currentUser.value ? 'dashboard' : 'welcome';
});

function normalize(vector) {
  return vector.map((value, index) => (value - min[index]) / (max[index] - min[index]));
}

function distance(a, b) {
  return Math.sqrt(a.reduce((sum, value, index) => sum + (value - b[index]) ** 2, 0));
}

function pssScore(answers) {
  const reverse = [3, 4, 6, 7];
  return answers.reduce((sum, answer, index) => sum + (reverse.includes(index) ? 4 - answer : answer), 0);
}

function recommendationFor(level) {
  if (level === 'Rendah') return 'Pertahankan rutinitas sehatmu. Luangkan waktu singkat untuk refleksi agar pola baik tetap terasa ringan.';
  if (level === 'Sedang') return 'Ambil jeda terstruktur, atur prioritas tugas hari ini, dan coba latihan napas 3-5 menit sebelum kembali belajar.';
  return 'Kurangi beban sementara bila memungkinkan, lakukan relaksasi terpandu, dan pertimbangkan menghubungi konselor kampus atau orang tepercaya.';
}

function classify() {
  const vector = [...form.answers, form.sleep_hours, form.task_intensity, form.fitness_level];
  const normalizedInput = normalize(vector);
  const neighbors = trainingData
    .map(([sample, label]) => ({ label, distance: distance(normalizedInput, normalize(sample)) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 5);
  const votes = neighbors.reduce((carry, item) => ({ ...carry, [item.label]: (carry[item.label] ?? 0) + 1 }), {});
  const stressLevel = Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0];

  return {
    id: crypto.randomUUID(),
    user_nrp: currentUser.value.nrp,
    created_at: new Date().toISOString(),
    pss_answers: [...form.answers],
    sleep_hours: form.sleep_hours,
    task_intensity: form.task_intensity,
    fitness_level: form.fitness_level,
    pss_score: pssScore(form.answers),
    stress_level: stressLevel,
    recommendation: recommendationFor(stressLevel),
    neighbor_summary: neighbors.map(item => ({ label: item.label, distance: item.distance.toFixed(4) })),
  };
}

function doLogin() {
  const found = accounts.find(account => [account.nrp, account.email].includes(login.login) && account.password === login.password);
  if (!found) {
    login.error = 'NRP/email atau password tidak sesuai.';
    return;
  }
  currentUser.value = found;
  localStorage.setItem('mindcare_user', JSON.stringify(found));
  login.error = '';
  view.value = 'dashboard';
}

function logout() {
  currentUser.value = null;
  localStorage.removeItem('mindcare_user');
  view.value = 'welcome';
}

function startAssessment() {
  step.value = 0;
  result.value = null;
  form.answers = Array(10).fill(null);
  form.sleep_hours = 7;
  form.task_intensity = 5;
  form.fitness_level = 3;
  view.value = 'assessment';
}

function submitAssessment() {
  result.value = classify();
  assessments.value = [result.value, ...assessments.value].slice(0, 20);
  localStorage.setItem('mindcare_assessments', JSON.stringify(assessments.value));
  view.value = 'result';
}

function openResult(item) {
  result.value = item;
  view.value = 'result';
}
</script>

<template>
  <div class="app-shell min-h-screen text-ink">
    <header v-if="currentUser" class="sticky top-0 z-30 border-b border-white/60 bg-cream/82 backdrop-blur-xl">
      <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <button class="flex items-center gap-3" @click="view = 'dashboard'">
          <img src="/images/mindcare_logo.svg" alt="MindCare Campus" class="h-11 w-auto max-w-[190px]" />
        </button>
        <nav class="flex items-center gap-2 text-sm font-semibold">
          <button class="rounded-xl px-3 py-2 text-ink/75 hover:bg-sage" @click="view = 'dashboard'">Dashboard</button>
          <button class="rounded-xl px-3 py-2 text-ink/75 hover:bg-sage" @click="startAssessment">Assessment</button>
          <button v-if="currentUser.role === 'konselor'" class="rounded-xl px-3 py-2 text-ink/75 hover:bg-sage" @click="view = 'admin'">
            <ShieldCheck class="inline h-4 w-4" /> Admin
          </button>
          <button class="rounded-xl px-3 py-2 text-ink/70 hover:bg-peach" @click="logout"><LogOut class="h-4 w-4" /></button>
        </nav>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-4 py-8">
      <section v-if="view === 'welcome'" class="grid min-h-[86vh] content-center gap-10 lg:grid-cols-[1.05fr_.95fr] lg:items-center">
        <div class="space-y-7">
          <img src="/images/mindcare_logo.svg" alt="MindCare Campus" class="h-auto w-72 max-w-full" />
          <div class="inline-flex items-center gap-2 rounded-full border border-teal/10 bg-white/75 px-4 py-2 text-sm font-bold text-teal shadow-sm backdrop-blur">
            <ShieldCheck class="h-4 w-4" /> Prototype self-assessment mahasiswa PENS
          </div>
          <div class="space-y-4">
            <h1 class="text-5xl font-extrabold leading-tight md:text-6xl">Kenali tekananmu sebelum terasa terlalu penuh.</h1>
            <p class="max-w-2xl text-lg leading-8 text-ink/70">
              Website prototype untuk mengukur tingkat stres dengan PSS-10 dan KNN yang berjalan langsung di browser.
            </p>
          </div>
          <button class="primary-button" @click="view = 'login'">Masuk ke prototype <ArrowRight class="ml-2 h-5 w-5" /></button>
        </div>
        <div class="soft-panel p-6">
          <div class="rounded-3xl bg-paper p-5">
            <div class="mb-6 h-3 overflow-hidden rounded-full bg-white"><div class="h-full w-2/3 rounded-full bg-mint"></div></div>
            <div class="rounded-3xl bg-white p-5 shadow-sm">
              <p class="text-sm font-bold text-teal">Pertanyaan 6 dari 13</p>
              <p class="mt-3 text-2xl font-extrabold">Seberapa sering kamu merasa gugup dan tertekan?</p>
            </div>
            <div class="mt-4 grid gap-3">
              <div v-for="label in answerLabels" :key="label" class="rounded-2xl border border-teal/10 bg-white px-4 py-3 font-semibold text-ink/75">{{ label }}</div>
            </div>
          </div>
          <div class="mt-5 grid grid-cols-3 gap-3 text-center">
            <div class="rounded-2xl bg-sage/80 p-4"><p class="text-2xl font-extrabold text-teal">13</p><p class="text-xs font-bold text-ink/55">Langkah</p></div>
            <div class="rounded-2xl bg-peach/80 p-4"><p class="text-2xl font-extrabold text-amber-700">KNN</p><p class="text-xs font-bold text-ink/55">Browser</p></div>
            <div class="rounded-2xl bg-coral/40 p-4"><p class="text-2xl font-extrabold text-rose-800">3</p><p class="text-xs font-bold text-ink/55">Kategori</p></div>
          </div>
        </div>
      </section>

      <section v-if="view === 'login'" class="grid min-h-[80vh] place-items-center">
        <form class="soft-panel w-full max-w-md space-y-5 p-8" @submit.prevent="doLogin">
          <div class="space-y-4">
            <img src="/images/mindcare_logo.svg" alt="MindCare Campus" class="h-auto w-56 max-w-full" />
            <div>
              <h1 class="text-3xl font-extrabold">Masuk Prototype</h1>
              <p class="mt-2 text-sm leading-6 text-ink/60">Gunakan akun demo untuk mencoba alur assessment dan dashboard.</p>
            </div>
          </div>
          <label class="block">
            <span class="font-semibold">NRP atau Email</span>
            <input v-model="login.login" class="mt-2 w-full rounded-2xl border border-teal/20 bg-white px-4 py-3 outline-none focus:border-teal" placeholder="5325600025" />
          </label>
          <label class="block">
            <span class="font-semibold">Password</span>
            <input v-model="login.password" type="password" class="mt-2 w-full rounded-2xl border border-teal/20 bg-white px-4 py-3 outline-none focus:border-teal" placeholder="password" />
          </label>
          <p v-if="login.error" class="rounded-2xl bg-coral/30 p-3 text-sm font-semibold">{{ login.error }}</p>
          <button class="primary-button w-full">Masuk</button>
          <div class="rounded-2xl bg-paper p-4 text-sm leading-6 text-ink/70">
            Mahasiswa: <b>5325600025</b> / <b>password</b><br />
            Konselor: <b>ADMIN001</b> / <b>password</b>
          </div>
        </form>
      </section>

      <section v-if="view === 'dashboard'" class="space-y-8">
        <div class="grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
          <div class="soft-panel p-8">
            <p class="text-sm font-bold text-teal">Halo, {{ currentUser.name }}</p>
            <h1 class="mt-3 text-4xl font-extrabold">Pantau ritmemu dengan lembut.</h1>
            <p class="mt-4 leading-7 text-ink/70">Assessment bisa diisi kapan saja saat emosi terasa berlebih atau saat ingin memeriksa pola stres berkala.</p>
            <button class="primary-button mt-7" @click="startAssessment"><ClipboardList class="mr-2 h-5 w-5" /> Mulai assessment</button>
          </div>
          <div class="soft-panel p-8">
            <p class="text-sm font-bold text-teal">Hasil terakhir</p>
            <div v-if="latest" class="mt-4">
              <p class="text-5xl font-extrabold">{{ latest.stress_level }}</p>
              <p class="mt-2 text-ink/65">Skor PSS-10: {{ latest.pss_score }}</p>
            </div>
            <p v-else class="mt-4 text-ink/65">Belum ada assessment tersimpan di browser ini.</p>
            <div class="mt-6 rounded-3xl bg-paper p-5">
              <div class="flex items-center gap-2 font-extrabold text-teal"><TrendingUp class="h-5 w-5" /> Rekomendasi cepat</div>
              <p class="mt-3 text-sm leading-6 text-ink/68">{{ statusTone }}</p>
            </div>
          </div>
        </div>
        <div class="grid gap-4 md:grid-cols-3">
          <div class="soft-panel p-5"><p class="text-sm font-bold text-ink/55">Total Assessment</p><p class="mt-2 text-3xl font-extrabold">{{ assessments.length }}</p></div>
          <div class="soft-panel p-5"><p class="text-sm font-bold text-ink/55">Rata-rata PSS</p><p class="mt-2 text-3xl font-extrabold">{{ averagePss }}</p></div>
          <div class="soft-panel p-5"><p class="text-sm font-bold text-ink/55">Mode Data</p><p class="mt-2 text-3xl font-extrabold">Lokal</p></div>
        </div>
        <div class="soft-panel p-6">
          <h2 class="text-2xl font-extrabold">Riwayat assessment</h2>
          <div class="mt-5 grid gap-3">
            <button v-for="item in assessments" :key="item.id" class="grid gap-3 rounded-3xl bg-paper p-4 text-left font-semibold md:grid-cols-4 md:items-center" @click="openResult(item)">
              <span class="flex items-center gap-2"><CalendarDays class="h-4 w-4 text-teal" /> {{ new Date(item.created_at).toLocaleDateString('id-ID') }}</span>
              <span>{{ item.stress_level }}</span>
              <span>Skor {{ item.pss_score }}</span>
              <span class="text-ink/60">Tidur {{ item.sleep_hours }}j</span>
            </button>
          </div>
        </div>
      </section>

      <section v-if="view === 'assessment'" class="mx-auto max-w-3xl">
        <div class="mb-8">
          <p class="text-sm font-bold text-teal">Langkah {{ step + 1 }} dari {{ totalSteps }}</p>
          <div class="mt-3 h-3 overflow-hidden rounded-full bg-white"><div class="h-full rounded-full bg-mint" :style="{ width: `${progress}%` }"></div></div>
        </div>
        <div class="soft-panel p-7 md:p-10">
          <template v-if="isQuestion">
            <p class="text-sm font-bold uppercase text-teal">PSS-10</p>
            <h1 class="mt-3 text-3xl font-extrabold leading-tight">{{ questions[step] }}</h1>
            <div class="mt-8 grid gap-3">
              <button v-for="(label, value) in answerLabels" :key="label" type="button" class="rounded-2xl border px-5 py-4 text-left font-bold" :class="form.answers[step] === value ? 'border-teal bg-sage text-teal' : 'border-teal/10 bg-white text-ink/70 hover:border-teal/30'" @click="form.answers[step] = value">
                {{ label }}
              </button>
            </div>
          </template>
          <template v-else>
            <p class="text-sm font-bold uppercase text-teal">Gaya hidup</p>
            <h1 class="mt-3 text-3xl font-extrabold leading-tight">{{ lifestyleStep.title }}</h1>
            <div class="mt-10 rounded-3xl bg-paper p-6">
              <div class="mb-4 text-center text-5xl font-extrabold text-teal">{{ form[lifestyleStep.key] }}<span class="text-2xl">{{ lifestyleStep.suffix }}</span></div>
              <input v-model.number="form[lifestyleStep.key]" type="range" :min="lifestyleStep.min" :max="lifestyleStep.max" class="w-full accent-teal" />
            </div>
          </template>
          <div class="mt-8 flex items-center justify-between gap-3">
            <button type="button" class="secondary-button" :disabled="step === 0" @click="step--"><ArrowLeft class="mr-2 h-5 w-5" /> Kembali</button>
            <button v-if="step < totalSteps - 1" type="button" class="primary-button" :disabled="!canContinue" @click="step++">Lanjut <ArrowRight class="ml-2 h-5 w-5" /></button>
            <button v-else type="button" class="primary-button" @click="submitAssessment">Lihat hasil <Send class="ml-2 h-5 w-5" /></button>
          </div>
        </div>
      </section>

      <section v-if="view === 'result' && result" class="grid gap-6 lg:grid-cols-[1fr_.8fr]">
        <div class="soft-panel p-8">
          <p class="text-sm font-bold text-teal">Hasil klasifikasi KNN</p>
          <h1 class="mt-3 text-4xl font-extrabold">Tingkat stres {{ result.stress_level }}</h1>
          <div class="mt-5 inline-flex rounded-2xl px-5 py-3 text-xl font-extrabold" :class="{ 'bg-sage text-teal': result.stress_level === 'Rendah', 'bg-peach text-amber-700': result.stress_level === 'Sedang', 'bg-coral/50 text-rose-800': result.stress_level === 'Tinggi' }">
            {{ result.stress_level }}
          </div>
          <p class="mt-6 text-lg leading-8 text-ink/70">{{ result.recommendation }}</p>
          <div class="mt-8 grid gap-3 sm:grid-cols-3">
            <div class="rounded-3xl bg-paper p-5"><p class="text-sm font-bold text-ink/55">PSS Score</p><p class="text-3xl font-extrabold">{{ result.pss_score }}</p></div>
            <div class="rounded-3xl bg-paper p-5"><p class="text-sm font-bold text-ink/55">Tidur</p><p class="text-3xl font-extrabold">{{ result.sleep_hours }}j</p></div>
            <div class="rounded-3xl bg-paper p-5"><p class="text-sm font-bold text-ink/55">Tugas</p><p class="text-3xl font-extrabold">{{ result.task_intensity }}/10</p></div>
          </div>
          <button class="primary-button mt-8" @click="startAssessment"><RotateCcw class="mr-2 h-5 w-5" /> Isi ulang</button>
        </div>
        <aside class="space-y-6">
          <div class="soft-panel p-6">
            <div class="flex items-center gap-3"><Music class="h-6 w-6 text-teal" /><h2 class="text-xl font-extrabold">Relaksasi singkat</h2></div>
            <p class="mt-3 text-sm leading-6 text-ink/65">Audio lokal dari folder public/audio.</p>
            <audio class="mt-5 w-full" controls src="/audio/calm-breathing.mp3"></audio>
          </div>
          <div class="soft-panel p-6">
            <div class="flex items-center gap-3"><Activity class="h-6 w-6 text-teal" /><h2 class="text-xl font-extrabold">Tetangga terdekat</h2></div>
            <div class="mt-4 space-y-2">
              <div v-for="neighbor in result.neighbor_summary" :key="`${neighbor.label}-${neighbor.distance}`" class="flex justify-between rounded-2xl bg-paper px-4 py-3 font-semibold">
                <span>{{ neighbor.label }}</span><span class="text-ink/55">{{ neighbor.distance }}</span>
              </div>
            </div>
          </div>
        </aside>
      </section>

      <section v-if="view === 'admin'" class="space-y-8">
        <div class="soft-panel p-8">
          <p class="text-sm font-bold text-teal">Monitoring institusi</p>
          <h1 class="mt-3 text-4xl font-extrabold">Statistik agregat prototype</h1>
          <p class="mt-3 text-ink/65">Data berasal dari assessment yang tersimpan di browser ini.</p>
          <div class="mt-8 grid gap-4 md:grid-cols-4">
            <div class="rounded-3xl bg-paper p-5"><p class="text-sm font-bold text-ink/55">Total</p><p class="text-4xl font-extrabold">{{ assessments.length }}</p></div>
            <div class="rounded-3xl bg-sage p-5"><p class="text-sm font-bold text-teal">Rendah</p><p class="text-4xl font-extrabold">{{ distribution.Rendah }}</p></div>
            <div class="rounded-3xl bg-peach p-5"><p class="text-sm font-bold text-amber-700">Sedang</p><p class="text-4xl font-extrabold">{{ distribution.Sedang }}</p></div>
            <div class="rounded-3xl bg-coral/50 p-5"><p class="text-sm font-bold text-rose-800">Tinggi</p><p class="text-4xl font-extrabold">{{ distribution.Tinggi }}</p></div>
          </div>
        </div>
        <div class="soft-panel p-6">
          <h2 class="flex items-center gap-2 text-2xl font-extrabold"><BarChart3 class="h-6 w-6 text-teal" /> Assessment terbaru</h2>
          <div class="mt-5 overflow-hidden rounded-3xl border border-teal/10">
            <table class="w-full text-left text-sm">
              <thead class="bg-paper text-ink/60"><tr><th class="p-4">Kode anonim</th><th class="p-4">Level</th><th class="p-4">PSS</th><th class="p-4">Tanggal</th></tr></thead>
              <tbody>
                <tr v-for="item in assessments" :key="item.id" class="border-t border-teal/10 bg-white">
                  <td class="p-4 font-bold">MHS-{{ item.user_nrp.slice(-4) }}</td>
                  <td class="p-4">{{ item.stress_level }}</td>
                  <td class="p-4">{{ item.pss_score }}</td>
                  <td class="p-4">{{ new Date(item.created_at).toLocaleString('id-ID') }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>
