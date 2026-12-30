import EventResponse from "./Event";
import { PublicProfile } from "./User";

export default interface CommentResponse {
  _id: string;
  user: PublicProfile;
  event: EventResponse;
  text: string;
}
