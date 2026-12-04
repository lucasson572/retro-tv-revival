import { createFileRoute } from "@tanstack/react-router";
import TelaFechada from "@/components/TelaFechada";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tela Fechada · TV retrô dos anos 90" },
      { name: "description", content: "Ligue a TV de tubo e relembre desenhos, locadora de jogos e fitas gravadas dos anos 90 e 2000." },
      { property: "og:title", content: "Tela Fechada · TV retrô dos anos 90" },
      { property: "og:description", content: "Ligue a TV de tubo e relembre os clássicos dos anos 90 e 2000." },
    ],
  }),
  component: TelaFechada,
});
