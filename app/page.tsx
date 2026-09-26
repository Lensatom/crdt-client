import Image from "next/image";
import Link from "next/link";
import { FiBell, FiHeart, FiMessageCircle, FiPlusCircle } from "react-icons/fi"

export default function Home() {

  const essays = [
    {
      id: 1,
      title: "Nothing Changed Since 1960",
      synopsis: "A critical reflection on the cyclical nature of post-colonial governance and institutional inertia.",
      authors: ["Korede Williams"],
      datePublished: "Aug. 10 2026",
      wordCount: 1200,
      thumbnail: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 2,
      title: "The Architecture of Solitude",
      synopsis: "How modern urban living quietly re-engineered our relationship with silence and community.",
      authors: ["Elena Rostova"],
      datePublished: "Aug. 14 2026",
      wordCount: 1850,
      thumbnail: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 3,
      title: "CRDTs in the Wild",
      synopsis: "Lessons learned while attempting to build collaborative text editing at scale without a central coordinator.",
      authors: ["Marcus Vance"],
      datePublished: "Aug. 18 2026",
      wordCount: 2400,
      thumbnail: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 4,
      title: "Why Great Products Rot",
      synopsis: "Feature accretion, corporate entropy, and the tragic inevitability of software bloat.",
      authors: ["Amina Bello", "Tunde Adeyemi"],
      datePublished: "Aug. 21 2026",
      wordCount: 1650,
      thumbnail: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 5,
      title: "The Myth of Pure Meritocracy",
      synopsis: "Deconstructing the invisible scaffolding that lifts few while telling the rest to pull harder.",
      authors: ["Julian Chen"],
      datePublished: "Aug. 25 2026",
      wordCount: 3100,
      thumbnail: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 6,
      title: "Typography as Interface",
      synopsis: "Letters do not merely encode meaning—they dictate cognitive cadence and spatial rhythm.",
      authors: ["Siddharth Nair"],
      datePublished: "Aug. 28 2026",
      wordCount: 980,
      thumbnail: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 7,
      title: "In Praise of Slow Code",
      synopsis: "An ode to writing software meant to endure decades rather than survive the next sprint demo.",
      authors: ["Claire Dupont"],
      datePublished: "Sep. 01 2026",
      wordCount: 1450,
      thumbnail: "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 8,
      title: "Echoes of the Lagos Heat",
      synopsis: "Memoir fragments documenting generator hums, dusk traffic, and kinetic afternoon dreams.",
      authors: ["Tunde Adeyemi"],
      datePublished: "Sep. 03 2026",
      wordCount: 2200,
      thumbnail: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 9,
      title: "The Illusion of Infinite Storage",
      synopsis: "Cloud economics, data hoarding, and the forgotten art of conscious forgetting.",
      authors: ["Hannah Lindqvist"],
      datePublished: "Sep. 06 2026",
      wordCount: 1340,
      thumbnail: "https://images.unsplash.com/photo-1507842229458-577930c477f2?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 10,
      title: "Machines That Compose",
      synopsis: "What generative models reveal about human narrative structures and recursive intuition.",
      authors: ["David K. O'Connor"],
      datePublished: "Sep. 09 2026",
      wordCount: 2750,
      thumbnail: "https://images.unsplash.com/photo-1520523839898-50712825e617?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 11,
      title: "The Return of the Local Web",
      synopsis: "Why peer-to-peer and offline-first protocols are experiencing an overdue renaissance.",
      authors: ["Mei-Ling Zhou", "Julian Chen"],
      datePublished: "Sep. 12 2026",
      wordCount: 1900,
      thumbnail: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 12,
      title: "Silence in the Age of Noise",
      synopsis: "Reclaiming the contemplative baseline when every second of attention is auctioned off.",
      authors: ["Ibrahim Sadiq"],
      datePublished: "Sep. 14 2026",
      wordCount: 1100,
      thumbnail: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 13,
      title: "The Decay of Digital Artifacts",
      synopsis: "File format bitrot, link death, and our failure to preserve cultural history online.",
      authors: ["Zoe Katsaros"],
      datePublished: "Sep. 16 2026",
      wordCount: 2050,
      thumbnail: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 14,
      title: "Craft Over Velocity",
      synopsis: "Rejecting manufactured urgency in favor of deliberate creative focus and timeless refinement.",
      authors: ["Lucas Silva"],
      datePublished: "Sep. 18 2026",
      wordCount: 1520,
      thumbnail: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 15,
      title: "Ghosts in the Transformer",
      synopsis: "Probing latent spaces to understand how models generalize and hallucinate abstract concepts.",
      authors: ["Priya Sharma"],
      datePublished: "Sep. 19 2026",
      wordCount: 3400,
      thumbnail: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 16,
      title: "The Geography of Belonging",
      synopsis: "Living across three passports and discovering home is a practice rather than a location.",
      authors: ["Chiamaka Okafor"],
      datePublished: "Sep. 20 2026",
      wordCount: 1780,
      thumbnail: "https://images.unsplash.com/photo-1524850011238-e3d235c7d4c9?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 17,
      title: "The Death of the Front Page",
      synopsis: "Algorithmic discovery has dissolved shared consensus and dismantled journalistic gatekeeping.",
      authors: ["Arthur Pendelton"],
      datePublished: "Sep. 21 2026",
      wordCount: 2150,
      thumbnail: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 18,
      title: "Designing for Skepticism",
      synopsis: "How to craft user experiences that respect skepticism and invite active scrutiny.",
      authors: ["Naomi Takahashi", "Arthur Pendelton"],
      datePublished: "Sep. 22 2026",
      wordCount: 1290,
      thumbnail: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 19,
      title: "Capital and Attention",
      synopsis: "An inquiry into dopamine economies, engagement loops, and human self-determination.",
      authors: ["Felix Vogel"],
      datePublished: "Sep. 23 2026",
      wordCount: 2600,
      thumbnail: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: 20,
      title: "On Writing by Hand",
      synopsis: "Why the tactile drag of graphite against paper unlocks thoughts the keyboard cannot summon.",
      authors: ["Nour Al-Mansoor", "John Doe", "Jane Smith", "Anonymous"],
      datePublished: "Sep. 24 2026",
      wordCount: 1040,
      thumbnail: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=300&q=80",
    },
  ]

  return (
    <main className="flex flex-1 w-screen h-screen flex-col items-center p-4">
      <div className="grid grid-cols-3 w-full max-w-230 gap-16">
        {essays.map((essay, index) => {
          const rotation = index % 2 === 0 ? 1 : -1;
          return (
            <div key={essay.id} className="w-full flex gap-3">
              <div style={{ rotate: `${rotation}deg` }} className={`w-18 h-25 shrink-0 bg-gray-200 border border-gray-200 rounded overflow-hidden relative`}>
                <Image
                  src={essay.thumbnail}
                  alt={essay.title}
                  className="w-full h-full object-cover"
                  width={120}
                  height={160}
                  loading="lazy"
                />
              </div>

              <div className="w-full flex flex-col justify-between">
                <div>
                  <h2 className="text-sm font-semibold leading-4.5">{essay.title}</h2>
                  <p className="text-[11px] text-gray-500 mt-1 flex flex-col">
                    {essay.authors.map((author, i) => (
                      <span key={author}>
                        {author}
                        {i < essay.authors.length - 1 && ", "}
                      </span>
                    ))}
                  </p>
                </div>

                <div className="flex justify-between items-center">
                  <div className="items-center gap-2 text-sm text-gray-400">
                    <div className="text-[10px] flex items-center gap-1 mt-0.5">
                      <FiHeart size={10} /> <span className="pt-0.5">200</span>
                      <FiMessageCircle size={10} /> 200
                    </div>
                    {/* <p className="text-[10px] mt-0.5">{essay.datePublished}</p> */}
                  </div>
                  <FiPlusCircle size={20} strokeWidth={1} color="#727272" />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </main>
  )
}