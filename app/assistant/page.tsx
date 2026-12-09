import { redirect } from "next/navigation";

/** The assistant is now a chat bubble on every page; old links open it on the home page. */
export default function AssistantPage() {
  redirect("/#assistant");
}
