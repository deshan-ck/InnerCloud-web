import React, { useEffect } from "react";
import Head from "next/head";

const sections = [
    { id: "help", title: "Help & Support", content: "Our support team is available 24/7 to assist you with any questions. Whether you're troubleshooting a technical issue or need guidance on our features, we're here to help." },
    { id: "safety", title: "Trust & Safety", content: "InnerCloud is built on trust. We implement rigorous verification processes, secure payment systems, and proactive monitoring to ensure a safe environment for everyone." },
    { id: "selling", title: "Selling on InnerCloud", content: "Learn how to maximize your success as a freelancer. From creating high-impact service listings to managing clients effectively, our seller guild has you covered." },
    { id: "buying", title: "Buying on InnerCloud", content: "A guide for businesses on how to hire and collaborate with Top-3 matches. Experience a streamlined workflow from request to delivery." },
];

function Support() {
    useEffect(() => {
        const handleHashChange = () => {
            const hash = window.location.hash.substring(1);
            if (hash) {
                const element = document.getElementById(hash);
                if (element) {
                    setTimeout(() => {
                        element.scrollIntoView({ behavior: "smooth" });
                    }, 100);
                }
            }
        };

        handleHashChange();
        window.addEventListener("hashchange", handleHashChange);
        return () => window.removeEventListener("hashchange", handleHashChange);
    }, []);

    return (
        <div className="min-h-screen bg-white">
            <Head>
                <title>Support | InnerCloud Help Center</title>
            </Head>

            <div className="bg-[#1F2937] text-white py-24 px-20">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-6xl font-bold mb-6">Support Center</h1>
                    <p className="text-xl text-gray-300 max-w-2xl">
                        Everything you need to know about using InnerCloud effectively.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto py-20 px-20 flex gap-12">
                <aside className="w-64 shrink-0 hidden lg:block">
                    <nav className="sticky top-40 flex flex-col gap-4 border-l-2 border-gray-100">
                        {sections.map((section) => (
                            <a
                                key={section.id}
                                href={`#${section.id}`}
                                className="pl-6 py-1 text-gray-500 hover:text-[#F97316] hover:border-l-2 hover:border-[#F97316] -ml-0.5 transition-all text-sm font-medium"
                            >
                                {section.title}
                            </a>
                        ))}
                    </nav>
                </aside>

                <main className="flex-1 flex flex-col gap-24">
                    {sections.map((section) => (
                        <section key={section.id} id={section.id} className="scroll-mt-40 animate-fade-in">
                            <h2 className="text-4xl font-bold text-[#1F2937] mb-8">{section.title}</h2>
                            <div className="text-xl text-gray-600 leading-relaxed border-l-4 border-[#F97316] pl-8 py-6 bg-gray-50 rounded-r-xl">
                                {section.content}
                            </div>
                            <div className="mt-12 w-full h-px bg-gray-100"></div>
                        </section>
                    ))}
                </main>
            </div>

            <style jsx>{`
        .animate-fade-in {
          animation: fadeIn 0.8s ease-out forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
        </div>
    );
}

export default Support;
