import Link from "next/link";
import React from "react";
import Image from "next/image";
import {
  FiGithub,
  FiInstagram,
  FiYoutube,
  FiLinkedin,
  FiTwitter,
} from "react-icons/fi";
import { categories } from "../utils/categories";

function Footer() {
  const socialLinks = [
    { name: "Github", icon: <FiGithub />, link: "https://www.github.com" },
    {
      name: "Youtube",
      icon: <FiYoutube />,
      link: "https://www.youtube.com/KishanSheth21/",
    },
    {
      name: "LinkedIn",
      icon: <FiLinkedin />,
      link: "https://www.linkedin.com/in/koolkishan/",
    },
    {
      name: "Instagram",
      icon: <FiInstagram />,
      link: "https://instagram.com/koolkishansheth",
    },
    {
      name: "Twitter",
      icon: <FiTwitter />,
      link: "https://twitter.com/koolkishansheth",
    },
  ];
  const data = [
    {
      headerName: "Categories",
      links: [
        ...categories.map(({ name }) => ({
          name,
          link: `/search?category=${encodeURIComponent(name)}`,
        })),
      ],
    },
    {
      headerName: "About",
      links: [
        { name: "Careers", link: "/about#careers" },
        { name: "Press & News", link: "/about#press" },
        { name: "Partnership", link: "/about#partnership" },
        { name: "Privacy Policy", link: "/about#privacy" },
        { name: "Terms of Service", link: "/about#terms" },
        { name: "Intellectual Property Claims", link: "/about#ip" },
        { name: "Investor Relations", link: "/about#investors" },
      ],
    },
    {
      headerName: "Support",
      links: [
        { name: "Help & Support", link: "/support#help" },
        { name: "Trust & Safety", link: "/support#safety" },
        { name: "Selling on InnerCloud", link: "/support#selling" },
        { name: "Buying on InnerCloud", link: "/support#buying" },
      ],
    },
    {
      headerName: "For Clients",
      links: [
        { name: "How it Works", link: "/clients#how-it-works" },
        { name: "InnerCloud Pro", link: "/clients#pro" },
        { name: "Success Stories", link: "/clients#stories" },
        { name: "Business Solutions", link: "/clients#business" },
      ],
    },
    {
      headerName: "For Freelancers",
      links: [
        { name: "Become a Seller", link: "/freelancers#become-a-seller" },
        { name: "Community Hub", link: "/freelancers#community" },
        { name: "Forum", link: "/freelancers#forum" },
        { name: "Events", link: "/freelancers#events" },
        { name: "Learn", link: "/freelancers#learn" },
      ],
    },
  ];

  return (
    <footer className="w-full bg-gray-50 border-t border-gray-200 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-10 lg:gap-12 pb-16 border-b border-gray-200">
          {data.map(({ headerName, links }) => (
            <li key={headerName} className="flex flex-col gap-4">
              <span className="font-bold text-gray-900 text-base">{headerName}</span>
              <ul className="flex flex-col gap-3">
                {links.map(({ name, link }) => (
                  <li key={name}>
                    <Link
                      href={link}
                      className="text-gray-600 hover:text-[#F97316] text-sm transition-colors duration-200"
                    >
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <div className="pt-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <Image
              src="/innercloud-logo.png"
              alt="InnerCloud"
              width={150}
              height={40}
              className="opacity-90"
            />
            <span className="text-gray-400 text-sm hidden md:inline">
              © InnerCloud International Ltd. 2026
            </span>
          </div>

          <ul className="flex gap-6">
            {socialLinks.map(({ icon, link, name }) => (
              <li key={name}>
                <Link
                  href={link}
                  className="text-xl text-gray-500 hover:text-[#F97316] transition-all duration-200"
                >
                  {icon}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 text-center md:hidden">
          <span className="text-gray-400 text-xs text-center">
            © InnerCloud International Ltd. 2026
          </span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
