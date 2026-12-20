import { Course } from '../types';
import { frCourse } from './fr/course';
import { deCourse } from './de/course';
import { esCourse } from './es/course';
import { enCourse } from './en/course';
export * from './stories';
export * from './en/course';
export * from './arabicTranslations';

export const courses: Course[] = [
  frCourse,
  deCourse,
  esCourse,
];

export const allCourses: Course[] = [
  frCourse,
  deCourse,
  esCourse,
  enCourse,
];
