export interface AlgoStep {
  array: number[]
  highlight: number[]
  sorted: number[]
  line: number
  note: string
}

export const ALGO_CODE: Record<string, string> = {
  bubble:
    'for i in range(len(data)):\n    for j in range(len(data) - 1 - i):\n        if data[j] > data[j + 1]:\n            data[j], data[j + 1] = data[j + 1], data[j]',
  selection:
    'for i in range(len(data)):\n    min_idx = i\n    for j in range(i + 1, len(data)):\n        if data[j] < data[min_idx]:\n            min_idx = j\n    data[i], data[min_idx] = data[min_idx], data[i]',
  insertion:
    'for i in range(1, len(data)):\n    key = data[i]\n    j = i - 1\n    while j >= 0 and data[j] > key:\n        data[j + 1] = data[j]\n        j -= 1\n    data[j + 1] = key',
  linear:
    'target = 30\nfor i in range(len(data)):\n    if data[i] == target:\n        print("Ditemukan di indeks", i)\n        break\nprint("Selesai")',
  binary:
    'low = 0\nhigh = len(data) - 1\nwhile low <= high:\n    mid = (low + high) // 2\n    if data[mid] == target:\n        print("Ditemukan di indeks", mid)\n        break\n    elif data[mid] < target:\n        low = mid + 1\n    else:\n        high = mid - 1',
}

export function bubbleSortSteps(input: number[]): AlgoStep[] {
  const data = [...input]
  const steps: AlgoStep[] = []
  const sorted: number[] = []
  steps.push({ array: [...data], highlight: [], sorted: [], line: 1, note: 'Mulai bubble sort. Pasangan bersebelahan dibandingkan dari kiri ke kanan.' })
  for (let i = 0; i < data.length - 1; i++) {
    steps.push({ array: [...data], highlight: [], sorted: [...sorted], line: 1, note: `Putaran ${i + 1}: sisa ${data.length - i} elemen yang belum pasti urut.` })
    for (let j = 0; j < data.length - 1 - i; j++) {
      const willSwap = data[j] > data[j + 1]
      steps.push({
        array: [...data],
        highlight: [j, j + 1],
        sorted: [...sorted],
        line: 3,
        note: `Bandingkan ${data[j]} dan ${data[j + 1]}: ${data[j]} > ${data[j + 1]}? ${willSwap ? 'Ya, tukar.' : 'Tidak, biarkan.'}`,
      })
      if (willSwap) {
        ;[data[j], data[j + 1]] = [data[j + 1], data[j]]
        steps.push({
          array: [...data],
          highlight: [j, j + 1],
          sorted: [...sorted],
          line: 4,
          note: `Tukar posisi: ${data[j]} dan ${data[j + 1]}.`,
        })
      }
    }
    sorted.push(data.length - 1 - i)
    steps.push({
      array: [...data],
      highlight: [],
      sorted: [...sorted],
      line: 1,
      note: `Elemen terbesar pada sisa list sudah di posisi akhirnya (${data[data.length - 1 - i]}).`,
    })
  }
  steps.push({ array: [...data], highlight: [], sorted: data.map((_, i) => i), line: 1, note: 'Selesai! List sudah terurut.' })
  return steps
}

export function selectionSortSteps(input: number[]): AlgoStep[] {
  const data = [...input]
  const steps: AlgoStep[] = []
  const sorted: number[] = []
  steps.push({ array: [...data], highlight: [], sorted: [], line: 1, note: 'Selection sort: cari nilai terkecil, lalu taruh di depan.' })
  for (let i = 0; i < data.length; i++) {
    let minIdx = i
    steps.push({ array: [...data], highlight: [i], sorted: [...sorted], line: 2, note: `Mulai dari indeks ${i}. Anggap ${data[i]} yang terkecil.` })
    for (let j = i + 1; j < data.length; j++) {
      steps.push({
        array: [...data],
        highlight: [minIdx, j],
        sorted: [...sorted],
        line: 4,
        note: `Bandingkan ${data[j]} dengan ${data[minIdx]}: ${data[j] < data[minIdx] ? 'lebih kecil, calon minimum baru.' : 'bukan minimum.'}`,
      })
      if (data[j] < data[minIdx]) {
        minIdx = j
        steps.push({ array: [...data], highlight: [minIdx], sorted: [...sorted], line: 5, note: `Minimum sementara sekarang ${data[minIdx]} (indeks ${minIdx}).` })
      }
    }
    if (minIdx !== i) {
      ;[data[i], data[minIdx]] = [data[minIdx], data[i]]
    }
    sorted.push(i)
    steps.push({ array: [...data], highlight: [i], sorted: [...sorted], line: 6, note: `Tukar minimum ke posisi ${i}. Elemen ${data[i]} sekarang final.` })
  }
  steps.push({ array: [...data], highlight: [], sorted: data.map((_, i) => i), line: 1, note: 'Selesai! List terurut.' })
  return steps
}

export function insertionSortSteps(input: number[]): AlgoStep[] {
  const data = [...input]
  const steps: AlgoStep[] = []
  const sorted = [0]
  steps.push({ array: [...data], highlight: [0], sorted: [...sorted], line: 1, note: 'Insertion sort: anggap elemen pertama sudah terurut.' })
  for (let i = 1; i < data.length; i++) {
    const key = data[i]
    let j = i - 1
    steps.push({ array: [...data], highlight: [i], sorted: [...sorted], line: 2, note: `Ambil ${key} sebagai key yang akan disisipkan.` })
    while (j >= 0 && data[j] > key) {
      steps.push({
        array: [...data],
        highlight: [j, j + 1],
        sorted: [...sorted],
        line: 5,
        note: `${data[j]} > ${key}, geser ${data[j]} ke kanan.`,
      })
      data[j + 1] = data[j]
      j -= 1
    }
    data[j + 1] = key
    sorted.push(i)
    steps.push({ array: [...data], highlight: [j + 1], sorted: [...sorted], line: 7, note: `Sisipkan ${key} di posisi ${j + 1}.` })
  }
  steps.push({ array: [...data], highlight: [], sorted: data.map((_, i) => i), line: 1, note: 'Selesai! List terurut.' })
  return steps
}

export function linearSearchSteps(input: number[], target: number): AlgoStep[] {
  const data = [...input]
  const steps: AlgoStep[] = []
  steps.push({ array: [...data], highlight: [], sorted: [], line: 1, note: `Cari angka ${target} dengan memeriksa satu per satu.` })
  for (let i = 0; i < data.length; i++) {
    const found = data[i] === target
    steps.push({
      array: [...data],
      highlight: [i],
      sorted: [],
      line: 3,
      note: `Periksa indeks ${i}: ${data[i]} == ${target}? ${found ? 'Ya!' : 'Tidak.'}`,
    })
    if (found) {
      steps.push({ array: [...data], highlight: [i], sorted: [], line: 4, note: `Ditemukan di indeks ${i}. Loop dihentikan dengan break.` })
      return steps
    }
  }
  steps.push({ array: [...data], highlight: [], sorted: [], line: 6, note: `Tidak ditemukan. Semua ${data.length} elemen sudah diperiksa.` })
  return steps
}

export function binarySearchSteps(input: number[], target: number): AlgoStep[] {
  const data = [...input]
  const steps: AlgoStep[] = []
  let low = 0
  let high = data.length - 1
  steps.push({ array: [...data], highlight: [], sorted: [], line: 1, note: `Cari ${target} pada list terurut. Mulai dengan seluruh rentang.` })
  while (low <= high) {
    const mid = Math.floor((low + high) / 2)
    steps.push({
      array: [...data],
      highlight: [mid],
      sorted: [],
      line: 4,
      note: `Rentang ${low}-${high}, tengah = ${mid} (nilai ${data[mid]}).`,
    })
    steps.push({
      array: [...data],
      highlight: [mid],
      sorted: [],
      line: 5,
      note: `${data[mid]} == ${target}? ${data[mid] === target ? 'Ya!' : data[mid] < target ? 'Tidak, target lebih besar.' : 'Tidak, target lebih kecil.'}`,
    })
    if (data[mid] === target) {
      steps.push({ array: [...data], highlight: [mid], sorted: [], line: 6, note: `Ditemukan di indeks ${mid}.` })
      return steps
    } else if (data[mid] < target) {
      low = mid + 1
      steps.push({ array: [...data], highlight: [mid], sorted: [], line: 9, note: `Buang kiri: low = ${low}.` })
    } else {
      high = mid - 1
      steps.push({ array: [...data], highlight: [mid], sorted: [], line: 11, note: `Buang kanan: high = ${high}.` })
    }
  }
  steps.push({ array: [...data], highlight: [], sorted: [], line: 3, note: `Tidak ditemukan: low (${low}) sudah melewati high (${high}).` })
  return steps
}
