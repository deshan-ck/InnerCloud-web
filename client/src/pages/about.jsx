import React, { useEffect } from "react";
import Head from "next/head";

const sections = [
    { id: "about", title: "About InnerCloud", content: "InnerCloud is a next-generation freelancing platform built on the principles of transparency, accountability, and AI-powered precision. We connect elite businesses with verified talent through a structured delivery framework." },
    { id: "careers", title: "Careers", content: "Join our team of innovators, engineers, and dreamers. We're always looking for talent to help us redefine the future of work. Explore our open positions and build something meaningful." },
    { id: "press", title: "Press & News", content: "Stay updated with the latest announcements, feature releases, and company milestones from InnerCloud. Our press kit is available for media inquiries." },
    { id: "partnership", title: "Partnership", content: "Collaborate with InnerCloud to expand your reach. We partner with industry leaders to provide integrated solutions for businesses and freelancers worldwide." },
    { id: "privacy", title: "Privacy Policy", content: "Your data security is our top priority. We employ industry-standard encryption and transparent data handling practices to protect your information." },
    { id: "terms", title: "Terms of Service", content: "Read our rules of engagement. Our terms are designed to ensure a fair, secure, and productive environment for all members of our community." },
    { id: "ip", title: "Intellectual Property Claims", content: "We respect creators. Learn about our IP policies and how we handle copyright, trademark, and ownership disputes in a transparent manner." },
    { id: "investors", title: "Investor Relations", content: "Access our financial reports, governance documents, and shareholder information. We are committed to transparency in our business growth and strategy." },
];

function About() {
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
                <title>About InnerCloud | Our Mission and Policies</title>
            </Head>

            {/* Hero Header */}
            <div className="bg-[#1F2937] text-white py-24 px-20">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-6xl font-bold mb-6">About Us</h1>
                    <p className="text-xl text-gray-300 max-w-2xl">
                        Building the infrastructure for the future of professional collaboration.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto py-20 px-20 flex gap-12">
                {/* Sidebar Navigation */}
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

                {/* Content Area */}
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

export default About;
