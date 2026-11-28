import { chapter1 } from './chapter1';
import { chapter2 } from './chapter2';
import { chapter3 } from './chapter3';
import { chapter4 } from './chapter4';
import { chapter5 } from './chapter5';
import { chapter6 } from './chapter6';
import type { ChapterData } from '../types/course';

export const chapters: ChapterData[] = [
  chapter1,
  chapter2,
  chapter3,
  chapter4,
  chapter5,
  chapter6
];

export const courseTotals = {
  chapters: chapters.length,
  mcqs: chapters.reduce((sum, ch) => sum + ch.mcqs.length, 0),
  trueFalse: chapters.reduce((sum, ch) => sum + ch.trueFalse.length, 0),
  examples: chapters.reduce((sum, ch) => sum + ch.appliedExamples.length, 0),
  essays: chapters.reduce((sum, ch) => sum + ch.essays.length, 0),
  definitions: chapters.reduce((sum, ch) => sum + ch.definitions.length, 0),
  enumerations: chapters.reduce((sum, ch) => sum + ch.enumerations.length, 0)
};
