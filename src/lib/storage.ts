import { Movie, Director, Actor, Question } from '../types';

export const getMovies = (): Movie[] => {
  const data = localStorage.getItem('afterimage_movies');
  return data ? JSON.parse(data) : [];
};

export const saveMovies = (movies: Movie[]) => {
  localStorage.setItem('afterimage_movies', JSON.stringify(movies));
};

export const getDirectors = (): Director[] => {
  const data = localStorage.getItem('afterimage_directors');
  return data ? JSON.parse(data) : [];
};

export const saveDirectors = (directors: Director[]) => {
  localStorage.setItem('afterimage_directors', JSON.stringify(directors));
};

export const getActors = (): Actor[] => {
  const data = localStorage.getItem('afterimage_actors');
  return data ? JSON.parse(data) : [];
};

export const saveActors = (actors: Actor[]) => {
  localStorage.setItem('afterimage_actors', JSON.stringify(actors));
};

export const getQuestions = (): Question[] => {
  const data = localStorage.getItem('afterimage_questions');
  return data ? JSON.parse(data) : [];
};

export const saveQuestions = (questions: Question[]) => {
  localStorage.setItem('afterimage_questions', JSON.stringify(questions));
};

export const clearAllData = () => {
  localStorage.removeItem('afterimage_movies');
  localStorage.removeItem('afterimage_directors');
  localStorage.removeItem('afterimage_actors');
  localStorage.removeItem('afterimage_questions');
};

export const exportAllData = () => {
  const data = {
    afterimage_movies: getMovies(),
    afterimage_directors: getDirectors(),
    afterimage_actors: getActors(),
    afterimage_questions: getQuestions(),
  };
  return JSON.stringify(data);
};

export const importAllData = (jsonData: string) => {
  try {
    const data = JSON.parse(jsonData);
    if (data.afterimage_movies) saveMovies(data.afterimage_movies);
    if (data.afterimage_directors) saveDirectors(data.afterimage_directors);
    if (data.afterimage_actors) saveActors(data.afterimage_actors);
    if (data.afterimage_questions) saveQuestions(data.afterimage_questions);
    return true;
  } catch (e) {
    console.error('Failed to import data', e);
    return false;
  }
};
