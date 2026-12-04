import { sql } from "drizzle-orm";
import {
  mysqlTable,
  int,
  bigint,
  varchar,
  text,
  date,
  double,
  timestamp,
  index,
  primaryKey,
} from "drizzle-orm/mysql-core";

/* ============= USER ============= */

export const user = mysqlTable("user", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  firstName: varchar("firstName", { length: 255 }).notNull(),
  lastName: varchar("lastName", { length: 255 }).notNull(),
  username: varchar("username", { length: 64 }).notNull().unique(),
  password: varchar("password", { length: 64 }).notNull(),
  role: varchar("role", { length: 20 }).notNull(),
  bankName: varchar("bankName", { length: 20 }).notNull(),
  bankAccount: varchar("bankAccount", { length: 255 }).notNull(),
});

/* ============= STUDENT ============= */

export const student = mysqlTable("student", {
  userId: int("userId").notNull().references(() => user.id, { onDelete: "cascade" }).primaryKey(),
  studentId: varchar("studentId", { length: 10 }).notNull().unique(),
  enrollmentDate: date("enrollmentDate").notNull(),
  numberCoursesEnrolled: int("numberCoursesEnrolled").notNull().default(0),
  numberCoursesCompleted: int("numberCoursesCompleted").notNull().default(0),
});

/* ============= TEACHER ============= */

export const teacher = mysqlTable("teacher", {
  userId: int("userId").notNull().references(() => user.id, { onDelete: "cascade" }).primaryKey(),
  teacherId: varchar("teacherId", { length: 10 }).notNull().unique(),
});

/* ============= TEACHER QUALIFICATION ============= */

export const teacherQualification = mysqlTable(
  "teacherQualification",
  {
    teacherId: int("teacherId").notNull().references(() => teacher.userId),
    qualification: varchar("qualification", { length: 255 }).notNull(),
  },
  (table) => ({
    pk: primaryKey({
      columns: [table.teacherId, table.qualification],
      name: "pk_teacherQualification",
    }),
  })
);

/* ============= COURSE ============= */

export const course = mysqlTable("course", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 80 }).notNull(),
  language: varchar("language", { length: 255 }).notNull(),
  description: text("description").notNull(),
  teacherId: int("teacherId").notNull().references(() => teacher.userId, { onDelete: "cascade" }),
  creTime: date("creTime").notNull().default(sql`(CURRENT_DATE())`),
  avgQuiz: int("avgQuiz").notNull().default(0),
  price: int("price").notNull().default(0),
});

/* ============= COURSE TOPIC ============= */

export const courseTopic = mysqlTable(
  "courseTopic",
  {
    courseId: int("courseId").notNull().references(() => course.id, { onDelete: "cascade" }),
    topic: varchar("topic", { length: 255 }).notNull(),
  },
  (table) => ({
    pk: primaryKey({
      columns: [table.courseId, table.topic],
      name: "pk_courseTopic",
    }),
  })
);

/* ============= SECTION ============= */

export const section = mysqlTable("section", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  numOfLecture: int("numOfLecture").notNull().default(0),
  timeToComplete: int("timeTocomplete").notNull().default(12),
  teacherId: int("teacherId").notNull().references(() => teacher.userId, { onDelete: "cascade" }),
  courseId: int("courseId").notNull().references(() => course.id, { onDelete: "cascade" }),
  creTime: date("creTime").notNull().default(sql`(CURRENT_DATE())`),
});

/* ============= QUIZ ============= */

export const quiz = mysqlTable("quiz", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 512 }).notNull(),
  state: varchar("state", { length: 20 }).notNull().default("opened"),
  attempt: int("attempt").notNull().default(1),
  duration: int("duration").notNull().default(10),
  teacherId: int("teacherId").notNull().references(() => teacher.userId, { onDelete: "cascade" }),
  sectionId: int("sectionId").notNull().references(() => section.id, { onDelete: "cascade" }),
  creTime: date("creTime").notNull().default(sql`(CURRENT_DATE())`),
});

/* ============= QUESTION ============= */

export const question = mysqlTable(
  "question",
  {
    id: int("id").notNull().unique("question_id_unique"),
    quizId: int("quizId").notNull().references(() => quiz.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 50 }).notNull().default("multiple choice"),
    answer: varchar("answer", { length: 255 }).notNull(),
    content: text("content").notNull(),
    creTime: date("creTime").notNull().default(sql`(CURRENT_DATE())`),
    teacherId: int("teacherId").notNull().references(() => teacher.userId, { onDelete: "cascade" }),
  },
  (table) => ({
    pk: primaryKey({
      columns: [table.id, table.quizId],
      name: "pk_question",
    }),
  })
);

/* ============= OPTION ============= */

export const option = mysqlTable(
  "option",
  {
    questionId: int("questionId").notNull().references(() => question.id, { onDelete: "cascade" }),
    option: varchar("option", { length: 528 }).notNull(),
  },
  (table) => ({
    pk: primaryKey({
      columns: [table.questionId, table.option],
      name: "pk_option",
    }),
  })
);

/* ============= ROADMAP ============= */

export const roadMap = mysqlTable("roadMap", {
  id: int("id").autoincrement().primaryKey(),
  instruction: text("instruction").notNull(),
  description: text("description"),
  name: varchar("name", { length: 255 }).notNull(),
  teacherId: int("teacherId").notNull().references(() => teacher.userId, { onDelete: "cascade" }),
});

/* ============= ROAD CERTIFICATION ============= */

export const roadCertification = mysqlTable("roadCertification", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 50 }).notNull(),
  expDate: date("expDate"),
  issueDate: date("issueDate").notNull().default(sql`(CURRENT_DATE())`),
  courseId: int("courseId").notNull().references(() => course.id, { onDelete: "cascade" }),
  studentId: int("studentId").notNull().references(() => student.userId, { onDelete: "cascade" }),
});

/* ============= REQUIRE COURSE ============= */

export const requireCourse = mysqlTable(
  "requireCourse",
  {
    courseId: int("courseId").notNull().references(() => course.id, { onDelete: "cascade" }),
    rCourseId: int("rCourseId").notNull().references(() => course.id, { onDelete: "cascade" }),
  },
  (table) => ({
    pk: primaryKey({
      columns: [table.courseId, table.rCourseId],
      name: "pk_requireCourse",
    }),
  })
);

/* ============= CERTIFICATION ============= */

export const certification = mysqlTable("certification", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 50 }).notNull(),
  issueDate: date("issueDate").notNull().default(sql`(CURRENT_DATE())`),
  expDate: date("expDate"),
  courseId: int("courseId").notNull().references(() => course.id, { onDelete: "cascade" }),
  studentId: int("studentId").notNull().references(() => student.userId, { onDelete: "cascade" }),
  // public verification code (BK-XXXX-XXXX-XXXX) and the GPA the certificate was issued with
  code: varchar("code", { length: 20 }).unique(),
  grade: double("grade"),
});

/* ============= JOIN ============= */

export const join = mysqlTable(
  "join",
  {
    courseId: int("courseId").notNull().references(() => course.id, { onDelete: "cascade" }),
    studentId: int("studentId").notNull().references(() => student.userId, { onDelete: "cascade" }),
    dateComplete: date("dateComplete"),
    dateStart: date("dateStart").notNull().default(sql`(CURRENT_DATE())`),
    progress: int("progress").notNull().default(0),
    GPA: double("GPA"),
  },
  (table) => ({
    pk: primaryKey({
      columns: [table.courseId, table.studentId],
      name: "pk_join",
    }),
    byStart: index("idx_join_dateStart").on(table.dateStart),
  })
);

/* ============= PAYMENT ============= */

// One row per PayOS checkout. Enrollment is only ever created from a PAID row.
export const payment = mysqlTable(
  "payment",
  {
    orderCode: bigint("orderCode", { mode: "number" }).primaryKey(),
    studentId: int("studentId").notNull().references(() => student.userId, { onDelete: "cascade" }),
    courseId: int("courseId").notNull().references(() => course.id, { onDelete: "cascade" }),
    amount: int("amount").notNull(),
    // PENDING | PAID | CANCELLED | EXPIRED | ENROLL_FAILED (paid but enrollment rejected -> needs refund)
    status: varchar("status", { length: 20 }).notNull().default("PENDING"),
    checkoutUrl: varchar("checkoutUrl", { length: 512 }),
    createdAt: timestamp("createdAt").notNull().defaultNow(),
    paidAt: timestamp("paidAt"),
  },
  (table) => ({
    byStudentCourse: index("idx_payment_student_course").on(table.studentId, table.courseId),
  })
);

/* ============= DO TABLE ============= */

export const dO = mysqlTable(
  "dO",
  {
    quizId: int("quizId").notNull().references(() => quiz.id, { onDelete: "cascade" }),
    studentId: int("studentId").notNull().references(() => student.userId, { onDelete: "cascade" }),
    score: double("score"),
    attemptOrder: int("attemptOrder").notNull().default(1),
  },
  (table) => ({
    pk: primaryKey({
      columns: [table.quizId, table.studentId, table.attemptOrder],
      name: "pk_dO",
    }),
  })
);

/* ============= ANSWER RECORD ============= */

export const answerRecord = mysqlTable(
  "answerRecord",
  {
    quizId: int("quizId").notNull().references(() => quiz.id, { onDelete: "cascade" }),
    studentId: int("studentId").notNull().references(() => student.userId, { onDelete: "cascade" }),
    questionId: int("questionId").notNull().references(() => question.id, { onDelete: "cascade" }),
    studentAns: text("studentAns"),
  },
  (table) => ({
    pk: primaryKey({
      columns: [table.questionId, table.studentId],
      name: "pk_answerRecord",
    }),
  })
);

/* ============= LECTURE ============= */

export const lecture = mysqlTable("lecture", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  state: varchar("state", { length: 20 }).notNull().default("uncomplete"),
  material: varchar("material", { length: 255 }),
  reference: varchar("reference", { length: 255 }),
  sectionId: int("sectionId").notNull().references(() => section.id, { onDelete: "cascade" }),
});

/* ============= INTERACT ============= */

export const interact = mysqlTable(
  "interact",
  {
    lectureId: int("lectureId").notNull().references(() => lecture.id, { onDelete: "cascade" }),
    studentId: int("studentId").notNull().references(() => student.userId, { onDelete: "cascade" }),
    // where the student stopped watching, and when they finished the lecture (null = not finished)
    positionSeconds: int("positionSeconds").notNull().default(0),
    completedAt: timestamp("completedAt"),
    updatedAt: timestamp("updatedAt").notNull().defaultNow().onUpdateNow(),
  },
  (table) => ({
    pk: primaryKey({
      columns: [table.lectureId, table.studentId],
      name: "pk_interact",
    }),
  })
);

/* ============= INCLUDE COURSE ============= */

export const includeCourse = mysqlTable(
  "includeCourse",
  {
    rmId: int("rmId").notNull().references(() => roadMap.id, { onDelete: "cascade" }),
    courseId: int("courseId").notNull().references(() => course.id, { onDelete: "cascade" }),
    order: int("order").notNull(),
  },
  (table) => ({
    pk: primaryKey({
      columns: [table.rmId, table.courseId],
      name: "pk_includeCourse",
    }),
  })
);

/* ============= VIEW ROADMAP ============= */

export const viewRoadMap = mysqlTable(
  "viewRoadMap",
  {
    rmId: int("rmId").notNull().references(() => roadMap.id, { onDelete: "cascade" }),
    studentId: int("studentId").notNull().references(() => student.userId, { onDelete: "cascade" }),
    suitability: int("suitability").notNull().default(0),
    timeSuitabilty: int("timeSuitability").notNull().default(0),
    courseSui: int("courseSui").notNull().default(0),
  },
  (table) => ({
    pk: primaryKey({
      columns: [table.rmId, table.studentId],
      name: "pk_viewRoadMap",
    }),
  })
);
