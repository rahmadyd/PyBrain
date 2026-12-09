import type { World } from '../../types'

export const LOCKED_WORLDS: World[] = [
  {
    id: 'world-4',
    order: 4,
    title: 'Python Menengah',
    subtitle: 'Dunia 4',
    description:
      'Exception, file handling, module, comprehension, lambda, iterator, generator, decorator, dan struktur proyek.',
    icon: 'wrench',
    accent: 'sun',
    available: false,
    modules: [],
  },
  {
    id: 'world-5',
    order: 5,
    title: 'Pemecahan Masalah',
    subtitle: 'Dunia 5',
    description:
      'Computational thinking, kompleksitas, rekursi, debugging, Git, unit testing, clean code, API, dan JSON.',
    icon: 'puzzle',
    accent: 'mint',
    available: false,
    modules: [],
  },
  {
    id: 'world-6',
    order: 6,
    title: 'Python untuk Data & AI',
    subtitle: 'Dunia 6',
    description:
      'NumPy, Pandas, Matplotlib, pembersihan data, aljabar linear dasar, dan fundamental machine learning.',
    icon: 'chart',
    accent: 'brand',
    available: false,
    modules: [],
  },
  {
    id: 'world-7',
    order: 7,
    title: 'Fondasi AI Engineering',
    subtitle: 'Dunia 7',
    description:
      'LLM, API, prompt engineering, embedding, vector database, RAG, LangChain, LlamaIndex, dan AI agent.',
    icon: 'brain',
    accent: 'berry',
    available: false,
    modules: [],
  },
  {
    id: 'world-8',
    order: 8,
    title: 'Deployment AI',
    subtitle: 'Dunia 8',
    description:
      'FastAPI, Docker, testing aplikasi AI, CI/CD, deployment, logging, monitoring, keamanan, dan otomasi workflow.',
    icon: 'rocket',
    accent: 'sun',
    available: false,
    modules: [],
  },
]
