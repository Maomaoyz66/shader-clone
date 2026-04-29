export type Project = {
  uid: string;
  title: string;
  subtitle: string;
  collaborator?: string;
  image: string;
  video: string;
};

export const PROJECTS: readonly Project[] = [
  {
    uid: "ehealth-arena",
    title: "eHealth Arena",
    subtitle: "3D Showroom",
    collaborator: "Markus Reklambyrå",
    image: "/images/projects/01-ehealth-arena.webp",
    video: "/videos/showreel.mp4",
  },
  {
    uid: "select-concept",
    title: "Select Concept",
    subtitle: "",
    image: "/images/projects/02-select-concept.webp",
    video: "/videos/showreel.mp4",
  },
  {
    uid: "gamily",
    title: "Gamily",
    subtitle: "",
    image: "/images/projects/03-gamily.webp",
    video: "/videos/showreel.mp4",
  },
  {
    uid: "alamance-foods",
    title: "Alamance Foods",
    subtitle: "",
    image: "/images/projects/04-alamance-foods.webp",
    video: "/videos/showreel.mp4",
  },
  {
    uid: "norrkopings-symfoniorkester",
    title: "Norrköpings Symfoniorkester",
    subtitle: "",
    image: "/images/projects/05-norrkopings-symfoniorkester.webp",
    video: "/videos/showreel.mp4",
  },
  {
    uid: "glasbolaget",
    title: "Glasbolaget",
    subtitle: "",
    image: "/images/projects/06-glasbolaget.webp",
    video: "/videos/showreel.mp4",
  },
  {
    uid: "spp-dream-generator",
    title: "SPP Dream Generator",
    subtitle: "",
    image: "/images/projects/07-spp-dream-generator.webp",
    video: "/videos/showreel.mp4",
  },
  {
    uid: "ica-nissen",
    title: "ICA-nissen",
    subtitle: "",
    image: "/images/projects/08-ica-nissen.webp",
    video: "/videos/showreel.mp4",
  },
  {
    uid: "norrkopings-hamn",
    title: "Norrköpings Hamn",
    subtitle: "",
    image: "/images/projects/09-norrkopings-hamn.webp",
    video: "/videos/showreel.mp4",
  },
  {
    uid: "heip",
    title: "HEIP",
    subtitle: "",
    image: "/images/projects/10-heip.webp",
    video: "/videos/showreel.mp4",
  },
  {
    uid: "design-is-funny",
    title: "Design is Funny",
    subtitle: "",
    image: "/images/projects/11-design-is-funny.webp",
    video: "/videos/showreel.mp4",
  },
] as const;
