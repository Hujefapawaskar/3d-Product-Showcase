import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Juice from "@/components/juice/Juice";
import { indexOf, JUICES } from "@/data/juices";

export const dynamicParams = false;
export const generateStaticParams = () => JUICES.map(({ id }) => ({ id }));

export async function generateMetadata({ params }) {
  const { id } = await params;
  const juice = JUICES[indexOf(id)];
  return juice ? { title: `${juice.name}: ${juice.tag.toLowerCase()}`, description: juice.note } : {};
}

export default async function Page({ params }) {
  const { id } = await params;
  const index = indexOf(id);
  if (index < 0) notFound();
  return (
    <>
      <Juice key={id} index={index} />
      <Footer key={`${id}-end`} />
    </>
  );
}
