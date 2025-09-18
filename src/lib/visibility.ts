export const POST_VISIBILITY = {
  public: "public",
  followers: "followers",
  by_request: "by_request",
} as const;

export type PostVisibility = keyof typeof POST_VISIBILITY;


