import { useState } from "react";
import { Link } from 'react-router-dom'
import { Copyright, RefreshCw } from "lucide-react";
import axios from 'axios'
import { showSuccess, showError } from "../components/ToastMessageBox.jsx"

const MESSAGE_MAX_LENGTH = 500;

const SUGGESTIONS = [
    "What's something you're really passionate about?",
    "What's a memory that always makes you smile?",
    "What do you enjoy doing in your free time?",
    "What's one goal you're excited to work toward?",
    "What's a skill you'd love to learn?",
    "What's the best piece of advice you've received?",
    "What's something that made you laugh recently?",
    "What's a place you'd love to visit someday?",
    "What's a song that has a special meaning to you?",
    "What's a small thing that makes your day better?",
    "What's something you're grateful for today?",
    "Who has influenced you the most?",
    "What's a hobby you'd recommend trying?",
    "What's the highlight of your week so far?",
    "What's one thing you wish more people knew about you?",
    "What's a challenge you're proud to have overcome?",
    "What's your favorite way to spend a relaxing day?",
    "What inspires you to keep moving forward?",
];

const getRandomSuggestions = (count = 3, excluded = []) => {
    const available = SUGGESTIONS.filter((suggestion) => !excluded.includes(suggestion));
    const shuffled = [...available];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
    }
    return shuffled.slice(0, count);
};

const PublicProfile = () => {
    const [link, setLink] = useState("")
    const [message, setMessage] = useState("")
    const [suggestedMessages, setSuggestedMessages] = useState(() => getRandomSuggestions());

    async function sendAnonymousMessage() {
        try {
            const result = await axios.post(`http://localhost:3000/api/feedback/send-message`,
                {
                    link: String(link),
                    content: message
                }
            )
            showSuccess(result?.data?.message)
        } catch (error) {
            showError(error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || error.message || 'Invalid credentials')
        } finally {
            setMessage("")
        }
    }

    return (
        <div className="min-h-screen w-full flex flex-col items-center">

            <header className="bg-(--text-color) w-full min-h-10 flex justify-center items-center px-4">
                <span className="flex items-center gap-2 text-(--background-color) font-medium text-center">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-(--background-color)" aria-hidden="true" />
                    Send honest messages without revealing who you are
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-(--background-color)" aria-hidden="true" />
                </span>
            </header>

            <main className="w-full max-w-xl px-5 py-5">

                <h1 className="text-3xl sm:text-4xl font-bold text-(--text-color) text-center select-none">
                    Public Profile Link
                </h1>

                <div className="flex flex-col mt-7 gap-3">
                    <label htmlFor="profile-link" className="text-sm font-semibold text-(--text-color) select-none">
                        Send an anonymous message to
                    </label>
                    <input
                        id="profile-link"
                        value={link}
                        onChange={(event) => setLink(event.target.value)}
                        type="text"
                        placeholder="Enter Link"
                        className="w-full rounded-xl border border-(--text-color)/30 bg-white/50 px-4 py-3 text-(--text-color) placeholder:text-(--text-color)/50 transition-colors hover:border-(--text-color)/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-(--text-color)/50"
                    />
                    <textarea
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        placeholder="Write your anonymous message here"
                        maxLength={MESSAGE_MAX_LENGTH}
                        aria-describedby="message-count"
                        className="h-36 w-full resize-none rounded-xl border border-(--text-color)/30 bg-white/50 px-4 py-3 text-(--text-color) placeholder:text-(--text-color)/50 transition-colors hover:border-(--text-color)/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-(--text-color)/50"
                    />
                    <p id="message-count" className="text-right text-sm text-(--text-color)/70 tabular-nums">
                        {message.length}/{MESSAGE_MAX_LENGTH} characters
                    </p>
                </div>

                <div className="flex justify-center gap-5">
                    <button
                        onClick={() => (
                            setMessage(''),
                            setLink('')
                        )}
                        type="reset"
                        className="min-w-32 rounded-xl bg-red-500 px-6 py-3 font-semibold text-(--text-color) shadow-md transition duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-color) cursor-pointer "
                    >
                        Reset
                    </button>
                    <button
                        onClick={() => sendAnonymousMessage()}
                        type="submit"
                        className="min-w-32 rounded-xl bg-(--highlight-color) px-6 py-3 font-semibold text-(--text-color) shadow-md transition duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-color) cursor-pointer "
                    >
                        Send it
                    </button>
                </div>

                {/* Suggestions */}
                <section className="mt-10">
                    <button
                        type="button"
                        onClick={() => setSuggestedMessages((current) => getRandomSuggestions(3, current))}
                        className="inline-flex items-center gap-2 rounded-md border px-3 py-2 font-medium text-md bg-black text-white cursor-pointer hover:bg-black/80 transition duration-150 active:scale-95 "
                    >
                        Suggest messages
                        <RefreshCw size={18} aria-hidden="true" />
                    </button>
                    <p className="px-1 mt-2 text-md font-semibold">Click on any message below to select it.</p>

                    <div className=" w-full py-5 px-4 border border-(--text-color)/30 rounded-lg mt-5">
                        <h2 className="text-2xl font-semibold" >Messages</h2>
                        <ul className="mt-2 space-y-4">
                            {suggestedMessages.map((text) => (
                                <li key={text}>
                                    <button
                                        type="button"
                                        onClick={() => setMessage(text)}
                                        className="w-full rounded-lg border border-(--text-color)/30 bg-white/50 px-4 py-3 text-(--text-color) text-center text-sm hover:border-slate-400 hover:bg-slate-50 focus:outline-none cursor-pointer transition duration-150 active:scale-98 "
                                    >
                                        {text}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

            </main>

            {/* Footer */}
            <footer className="w-100 border-t border-slate-500 pt-3 text-center mb-5">
                <p className="text-sm text-slate-600">Want your own message board?</p>
                <Link
                    to="/login"
                    className="mt-3 inline-block rounded-md bg-slate-900 px-5 py-2 text-sm font-medium text-white hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 transition duration-150"
                >
                    Create Your Account
                </Link>
                <p className="mt-5 flex items-center justify-center gap-1.5 text-sm text-slate-600">
                    <Copyright size={14} aria-hidden="true" />
                    <a
                        href="https://github.com/ashutoshJha-2025"
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-slate-900 hover:underline"
                    >
                        github.com/ashutoshJha-2025
                    </a>
                </p>
            </footer>

        </div>
    );
};

export default PublicProfile;