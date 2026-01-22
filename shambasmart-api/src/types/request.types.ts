export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  phone: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  access_token: string;
  refresh_token: string;
  password: string;
}

export interface LinkTelegramRequest {
  email: string;
  telegram_id: string;
}

export interface BotUserContextRequest {
  telegram_id: string;
}

export interface BotEnrollRequest {
  telegram_id: string;
  course_slug: string;
}

export interface BotProgressRequest {
  telegram_id: string;
}

export interface BotLessonCompleteRequest {
  telegram_id: string;
  lesson_id: string;
}

export interface QuizSubmissionRequest {
  answers: Record<string, string>;
}

export interface ConversationFeedbackRequest {
  rating: number;
  feedback: string;
  message_id?: string;
}
