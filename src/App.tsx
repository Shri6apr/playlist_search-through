// src/Ywl.tsx
import { useState, useEffect, useCallback } from "react";
import { AlertCircle } from "lucide-react";
import './index.css';

// UI components
import { Skeleton } from "./ui/skeleton";
import { Input } from "./ui/input";
import Button  from "./ui/Button";


// ----------------------
// Interfaces
// ----------------------
interface VideoData {
  title: string;
  url: string;
}

// ----------------------
// Component
// ----------------------
export default function App() {
  // ----------------------
  // States
  // ----------------------
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [allVideos, setAllVideos] = useState<VideoData[]>([]);
  const [filteredVideos, setFilteredVideos] = useState<VideoData[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  // ----------------------
  // Scraping Function
  // ----------------------
  const scrapePlaylist = async (): Promise<VideoData[]> => {
    let prevCount = 0;
    const scrollContainer = document.documentElement;
    const SCROLL_DELAY = 1500;
    const MAX_ATTEMPTS = 150;

    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      scrollContainer.scrollTop = scrollContainer.scrollHeight;
      await new Promise((res) => setTimeout(res, SCROLL_DELAY));

      const currentVideos = document.querySelectorAll("#contents ytd-playlist-video-renderer");
      const currentCount = currentVideos.length;

      if (
        currentCount === prevCount &&
        scrollContainer.scrollHeight - scrollContainer.scrollTop <= window.innerHeight + 10
      ) {
        console.log(`[scrapePlaylist] End reached. Total videos: ${currentCount}`);
        break;
      }

      prevCount = currentCount;
      console.log(`[scrapePlaylist] Attempt ${i + 1}: ${currentCount} videos so far`);
    }

    const videoData: VideoData[] = [];
    document.querySelectorAll("#contents ytd-playlist-video-renderer").forEach((el) => {
      const title = el.querySelector("#video-title")?.textContent?.trim() || "";
      const link =
        el.querySelector("a#video-title-container") ||
        el.querySelector("a.yt-simple-endpoint.ytd-playlist-video-renderer");
      const href = link?.getAttribute("href") || "";
      const url = href ? (href.startsWith("http") ? href : `https://www.youtube.com${href}`) : "";

      if (title && url) videoData.push({ title, url });
    });

    return videoData;
  };

  // ----------------------
  // Storage Functions
  // ----------------------
  const loadFromStorage = async () => {
    try {
      const result = await chrome.storage.local.get(["watchLaterTitles"]);
      if (result.watchLaterTitles) {
        setAllVideos(result.watchLaterTitles);
        setFilteredVideos(result.watchLaterTitles);
      }
    } catch (e) {
      console.error("Load error:", e);
      setError("Failed to load saved videos. Try fetching again.");
    }
  };

  const saveToStorage = async (videos: VideoData[]) => {
    try {
      await chrome.storage.local.set({ watchLaterTitles: videos });
    } catch (e) {
      console.error("Save error:", e);
    }
  };

  // ----------------------
  // Effects
  // ----------------------
  useEffect(() => {
    loadFromStorage();
  }, []);

  // ----------------------
  // Handlers
  // ----------------------
  // Replace the URL check in your handleFetch function with this more flexible version:

const handleFetch = async () => {
  setIsLoading(true);
  setError(null);
  setAllVideos([]);
  setFilteredVideos([]);
  setSearchTerm("");

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab?.id) return setError("No active tab found.");
    
    // Check if we're on any YouTube playlist page
    const isPlaylistPage = tab.url && (
      (tab.url.includes("youtube.com/playlist") && tab.url.includes("list=")) ||
      (tab.url.includes("youtube.com/watch") && tab.url.includes("list="))
    );
    
    if (!isPlaylistPage) {
      
      return setError("Please open a YouTube playlist page. The URL should contain 'list=' parameter.");
    }

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: scrapePlaylist,
    });

    const videos: VideoData[] = results?.[0]?.result || [];
    if (videos.length) {
      setAllVideos(videos);
      setFilteredVideos(videos);
      saveToStorage(videos);
    } else {
      setError("No videos found. Check if you're on the correct playlist.");
    }
  } catch (e) {
    console.error("Fetch error:", e);
    setError("An unexpected error occurred.");
  } finally {
    setIsLoading(false);
  }
};
  const handleSearch = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const query = e.target.value.toLowerCase();
      setSearchTerm(query);
      setFilteredVideos(
        query.trim()
          ? allVideos.filter((v) => v.title.toLowerCase().includes(query))
          : allVideos
      );
    },
    [allVideos]
  );

  // ----------------------
  // JSX
  // ----------------------
  return (
    <section className="bg-yellow-200 border-4 border-black p-6 rounded-md shadow-[8px_8px_0px_0px_black] max-w-2xl mx-auto transform hover:shadow-[12px_12px_0px_0px_black] transition-shadow duration-200 ease-in-out flex flex-col gap-4">
      <h2 className="text-3xl font-mono font-bold text-black text-center">
        🎬 Search My Playlist
      </h2>
      <Button
        onClick={handleFetch}
        className="w-full px-6 py-3 font-bold text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-500 transition-all duration-300"
        disabled={false}
      >
        {isLoading ? "Fetching..." : "Fetch/Refresh My Playlist"}
      </Button>

      {error && (
        <div className="flex items-center p-3 rounded-md bg-red-100 text-red-800">
          <AlertCircle className="w-5 h-5 mr-2" />
          <p>{error}</p>
        </div>
      )}

      {isLoading && (
        <div className="space-y-2">
          <Skeleton className="w-full h-4 bg-gray-700" />
          <Skeleton className="w-5/6 h-4 bg-gray-700" />
          <Skeleton className="w-4/6 h-4 bg-gray-700" />
        </div>
      )}

      {allVideos.length > 0 && !isLoading && !error && (
        <>
          <Input
            type="text"
            placeholder="Search video titles..."
            value={searchTerm}
            onChange={handleSearch}
            className="w-full p-2 border border-gray-300 rounded-md"
          />
          <div className="max-h-80 overflow-y-auto border border-gray-200 rounded-md p-2">
            {filteredVideos.length ? (
              <ul className="space-y-2">
                {filteredVideos.map((video, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 p-2 bg-gray-50 rounded-md hover:bg-gray-100"
                  >
                    <a
                      href={video.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-700 hover:underline"
                    >
                      {video.title}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-600 text-center py-4">No videos found.</p>
            )}
          </div>
        </>
      )}

      {!allVideos.length && !isLoading && !error && (
        <p className="text-gray-600 text-center py-4">
          Click "Fetch/Refresh My Playlist" to load your Watch Later videos.
          <br />
          *Make sure you are on your YouTube Watch Later playlist page.*
        </p>
      )}
    </section>
  );
}