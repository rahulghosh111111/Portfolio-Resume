import { Activity } from "@/components/site/activity";
import { Background } from "@/components/site/background";
import { Contact } from "@/components/site/contact";
import { Header } from "@/components/site/header";
import { Ira } from "@/components/site/ira";
import { Teammates } from "@/components/site/teammates";
import { Town } from "@/components/site/town/town";
import { Work } from "@/components/site/work";
import { profile } from "@/lib/data";
import { getActivity } from "@/lib/github";

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.title,
  url: profile.site,
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Bhubaneswar", addressCountry: "IN" },
  sameAs: [profile.github, profile.linkedin, profile.x],
};

export default async function Home() {
  const activity = await getActivity();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <a
        href="#main"
        className="btn btn-hot fixed left-4 top-3 z-[60] -translate-y-24 focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Town />
        <Ira />
        <Work />
        {activity && <Activity activity={activity} />}
        <Background />
        <Teammates />
        <Contact />
      </main>
    </>
  );
}
