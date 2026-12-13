import type { Metadata } from "next";
import { WelcomeFlow } from "./WelcomeFlow";

export const metadata: Metadata = {
  title: "Welcome to Spanish",
};

export default function WelcomePage() {
  return <WelcomeFlow />;
}
