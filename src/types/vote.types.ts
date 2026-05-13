export interface VotePayload {
  pollId: string;
  optionId: string;
}

export interface VoteAck {
  optionId: string;
  pollId: string;
  votes: number;
}
