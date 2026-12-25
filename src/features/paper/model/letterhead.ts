export type Letterhead = {
  logo: string;
  schoolName: string;
  examName: string;
  subject: string;
  subjectCode: string;
  set: string;
  timeAllowed: string;
  maximumMarks: string;
};

export const defaultLetterhead: Letterhead = {
  logo: "",
  schoolName: "Sanskar Public School, Gr. Noida West",
  examName: "Half-Yearly Examination (2026-27)",
  subject: "Social Science",
  subjectCode: "087",
  set: "A",
  timeAllowed: "3 hours",
  maximumMarks: "80",
};
