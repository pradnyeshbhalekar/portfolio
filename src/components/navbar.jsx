import React, { useState } from "react";
import { Link } from "react-scroll";
import { Menu, X } from "lucide-react";
import { useContent } from "../content";
import { unseenPosts, usePosts } from "../posts/feed";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const feed = usePosts();
  const hasNew = unseenPosts(feed).length > 0;

  const links = ["about", ...useContent("order")];

  // The posts have a page of their own, linked once there is something on it.
  const cookingLink = (className) =>
    feed.posts.length > 0 && (
      <a href="/cooking/" className={className}>
        COOKING
        {hasNew && <span role="img" aria-label="new" className="inline-block w-1.5 h-1.5 ml-1.5 mb-2 bg-[#ffd48a]" />}
      </a>
    );

  return (
    <nav className="w-full fixed top-0 left-0 z-50" role="navigation" aria-label="Main navigation">
      <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">

        {/* Logo */}
        <Link
          to="about"
          smooth={true}
          duration={500}
          offset={-80}
          className="font-arcade text-2xl text-indigo-300 tracking-wider cursor-pointer select-none"
          onClick={() => setOpen(false)}
        >
          PRADNYESH
        </Link>

        {/* Desktop menu */}
        <div className="hidden md:flex items-center gap-10">
          {links.map((id) => (
            <Link
              key={id}
              to={id}
              smooth={true}
              duration={500}
              spy={true}
              offset={-80}
              activeClass="text-indigo-400"
              className="font-arcade text-md text-gray-300 hover:text-indigo-300 cursor-pointer select-none"
            >
              {id.toUpperCase()}
            </Link>
          ))}
          {cookingLink("font-arcade text-md text-gray-300 hover:text-indigo-300 select-none")}
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setOpen((s) => !s)}
          className="md:hidden text-gray-300"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile dropdown (no background) */}
      {open && (
        <div className="md:hidden py-3 px-4 flex flex-col gap-4">
          {links.map((id) => (
            <Link
              key={id}
              to={id}
              smooth={true}
              duration={500}
              offset={-80}
              className="font-arcade text-gray-300 text-lg hover:text-indigo-300 cursor-pointer select-none"
              onClick={() => setOpen(false)}
            >
              {id.toUpperCase()}
            </Link>
          ))}
          {cookingLink("font-arcade text-gray-300 text-lg hover:text-indigo-300 select-none")}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
