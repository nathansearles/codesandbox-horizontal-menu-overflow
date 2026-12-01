import "./styles.css";

import React from "react";
import { motion } from "framer-motion";
import {
  uniqueNamesGenerator,
  Config,
  adjectives,
  colors,
} from "unique-names-generator";
import { ChevronLeft, ChevronRight } from "lucide-react";

const configLabel: Config = {
  dictionaries: [colors, adjectives],
  separator: " ",
  style: "capital",
};

const items = Array.from({ length: 20 }, (_, index) => ({
  index: index,
  label: uniqueNamesGenerator(configLabel),
}));

type Item = {
  index: number;
  label: string;
};

export default function App() {
  const overflowRef = React.useRef<HTMLDivElement>(null);
  const [selectedTab, setSelectedTab] = React.useState(0);
  const [scrollState, setScrollState] = React.useState({
    showNextButton: false,
    showPrevButton: false,
  });

  const handleClick = (e: React.SyntheticEvent, item: Item) => {
    e.preventDefault();
    setSelectedTab(item.index);
    e.currentTarget.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "nearest",
    });
  };

  const updateScrollState = () => {
    const container = overflowRef.current;
    if (!container) return;

    const showPrevButton = container.scrollLeft > 0;
    const showNextButton =
      container.scrollLeft < container.scrollWidth - container.clientWidth;

    setScrollState({ showNextButton, showPrevButton });
  };

  const scroll = (direction: "left" | "right") => {
    const container = overflowRef.current;

    // Simplified logic but scrolls past list on mobile
    // if (container) {
    //   const scrollAmount = container.clientWidth; // Scroll by the visible width
    //   container.scrollBy({
    //     left: direction === "left" ? -scrollAmount : scrollAmount,
    //     behavior: "smooth",
    //   });
    // }

    if (container) {
      // Width of the visible content
      const clientWidth = container.clientWidth;

      // Current horizontal scroll position
      const scrollLeft = container.scrollLeft;

      // Total scrollable width
      const scrollWidth = container.scrollWidth;

      // Maximum scrollable amount (total scrollable width minus visible width)
      const maxScrollLeft = scrollWidth - clientWidth;

      // Calculate how much to scroll by
      let scrollAmount = clientWidth;

      // Adjust for the left direction or if we are close to the edges
      if (direction === "left") {
        scrollAmount = scrollLeft < scrollAmount ? scrollLeft : scrollAmount;
      } else if (direction === "right") {
        scrollAmount =
          scrollLeft + scrollAmount > maxScrollLeft
            ? maxScrollLeft - scrollLeft
            : scrollAmount;
      }

      container.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  React.useEffect(() => {
    const container = overflowRef.current;
    if (container) {
      updateScrollState(); // Update the buttons visibility on load

      const handleResize = () => {
        updateScrollState(); // Update on resize as well
      };

      container.addEventListener("scroll", updateScrollState);
      window.addEventListener("resize", handleResize);

      return () => {
        container.removeEventListener("scroll", updateScrollState);
        window.removeEventListener("resize", handleResize);
      };
    }
  }, []);

  return (
    <div className="app">
      <div className="container">
        <div className="submenu">
          <div
            className="overflow"
            ref={overflowRef}
            onScroll={updateScrollState}
          >
            <div className="wrapper">
              <nav>
                <ul className="items">
                  {items.map((item) => (
                    <li key={item.label}>
                      <a
                        href=""
                        className={`item ${
                          item.index === selectedTab ? "selected" : ""
                        }`}
                        onClick={(e) => handleClick(e, item)}
                      >
                        {item.label}
                      </a>
                      {item.index === selectedTab ? (
                        <motion.div
                          className="item-underline"
                          layoutId="item-underline"
                        />
                      ) : null}
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
          <div className="edge left" />
          <div className="edge right" />
          <div className="submenu-underline" />
          <div className="submenu-controls">
            {scrollState.showPrevButton && (
              <button
                onClick={() => scroll("left")}
                aria-label="Scroll left"
                className="button-left"
              >
                <ChevronLeft />
              </button>
            )}
            {scrollState.showNextButton && (
              <button
                onClick={() => scroll("right")}
                aria-label="Scroll right"
                className="button-right"
              >
                <ChevronRight />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
