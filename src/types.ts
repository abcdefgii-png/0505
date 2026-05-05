export interface Movie {
  id: string;
  title: string;
  originalTitle: string;
  genres: string[];
  year: string;
  area: string;
  director: string;
  cast: string[];
  poster: string; // base64 or URL
  synopsis: string;
  comment: string; // Repo / 我的点评
  starRating: number | null; // 1-5
  doubanRating: string;
  source: string;
  quote: string;
  moodTags: string[];
  createdAt: string;
  updatedAt: string;
  
  // Legacy compatibility
  rating?: string;
  posterUrl?: string;
  region?: string;
  myRate?: string;
}

export interface Director {
  id: string;
  name: string;
  avatar: string;
  birthDate: string;
  country: string;
  bio: string;
  works: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Actor {
  id: string;
  name: string;
  avatar: string;
  birthDate: string;
  country: string;
  bio: string;
  works: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  id: string;
  movieId: string;
  type: 'single' | 'boolean' | 'text';
  question: string;
  options?: { A: string; B: string; C: string; D: string }; // For single
  answer: string; // A/B/C/D, '正确'/'错误', or reference answer for text
  createdAt: string;
  updatedAt: string;
}

export const GENRES = ['动作', '喜剧', '爱情', '科幻', '犯罪', '冒险', '恐怖', '动画', '战争', '悬疑', '灾难', '其他'];
export const REGIONS = ['内地', '中国香港', '中国台湾', '美国', '日本', '韩国', '泰国', '印度', '英国', '法国', '德国', '加拿大', '西班牙', '意大利', '澳大利亚', '其他'];
export const PREDEFINED_MOODS = ['开心', '难过', '疲惫', '焦虑', '孤独', '迷茫', '低落', '烦躁', '平静', '空虚', '失眠', '沉默', '记忆', '错过', '爱', '宇宙', '真相', '末日', '归处', '破碎'];
