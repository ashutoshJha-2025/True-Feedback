import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Copy, MessageCircle, RefreshCw, X } from "lucide-react";
import { showError, showSuccess } from "../components/ToastMessageBox.jsx";
import axios from 'axios'

const initialMessages = [
    {
        id: 1,
        content: "What's your favorite movie?",
        date: "Jan 30, 2024 · 6:15 PM",
    },
    {
        id: 2,
        content: "What's something you've always wanted to learn, but haven't had the chance to yet?",
        date: "Jan 30, 2024 · 5:59 PM",
    },
    {
        id: 3,
        content: "What's a favorite childhood memory?",
        date: "Jan 30, 2024 · 9:01 PM",
    },
];

const Dashboard = () => {
    const [messages, setMessages] = useState(initialMessages);
    const [isAcceptingMessages, setIsAcceptingMessages] = useState(true);
    const navigate = useNavigate();
    const shareLink = "truefeedback.com/api/u1/";

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(shareLink);
            showSuccess("Your profile link has been copied.");
        } catch {
            showError("Unable to copy the profile link.");
        }
    };

    async function logout() {
        try {
            const response = await axios.post("http://localhost:3000/api/auth/logout", { withCredentials: true })
            showSuccess('Logged out successfully')
            navigate('/')
        } catch (error) {
            showError(error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || error.message || 'Invalid credentials')
        }
    }

    async function deleteAccount() {
        const confirmed = window.confirm(
            'Permanently delete your account and message history'
        );

        if (!confirmed) return;

        try {
            const response = await axios.delete("http://localhost:3000/api/auth/delete-account", { withCredentials: true });
            showSuccess('Account deleted successfully');
            navigate('/');
        } catch (error) {
            showError(error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || error.message || 'Invalid credentials')
        }
    }


    return (
        <div className="min-h-screen bg-(--background-color) text-(--text-color)">
            <header className="bg-(--text-color) text-(--background-color) shadow-sm">
                <div className="mx-auto flex min-h-16 w-full max-w-5xl items-center justify-between gap-4 px-5">
                    <a href="/dashboard" className="text-2xl font-bold tracking-tight">
                        True Feedback
                    </a>
                    <div className="flex items-center gap-4 sm:gap-8">
                        <p className="hidden text-sm sm:block">Welcome, hc</p>
                        <button
                            type="button"
                            onClick={() => logout()}
                            className="rounded-lg bg-(--background-color) px-4 py-2 text-sm font-semibold text-(--text-color) transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--highlight-color) cursor-pointer "
                        >
                            Logout
                        </button>
                        <button
                            type="button"
                            onClick={() => deleteAccount()}
                            className="rounded-lg bg-(--background-color) px-4 py-2 text-sm font-semibold text-(--text-color) transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--highlight-color) cursor-pointer"
                        >
                            Delete Account
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto w-full max-w-5xl px-5 pb-12 pt-10 sm:pt-12">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">User Dashboard</h1>

                <section className="mt-6" aria-labelledby="share-link-heading">
                    <h2 id="share-link-heading" className="mb-2 text-base font-semibold">
                        Copy your unique link
                    </h2>
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                            aria-label="Your profile link"
                            readOnly
                            value={shareLink}
                            className="min-w-0 flex-1 rounded-xl border border-(--text-color)/15 bg-white/70 px-4 py-3 text-sm text-(--text-color) outline-none"
                        />
                        <button
                            type="button"
                            onClick={copyLink}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-(--text-color) px-5 py-3 text-sm font-semibold text-(--background-color) transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--highlight-color) cursor-pointer "
                        >
                            <Copy size={16} aria-hidden="true" />
                            Copy link
                        </button>
                    </div>
                </section>

                <div className="mt-5 flex items-center gap-3">
                    <button
                        type="button"
                        role="switch"
                        aria-checked={isAcceptingMessages}
                        aria-label="Accept messages"
                        onClick={() => setIsAcceptingMessages((currentValue) => !currentValue)}
                        className={`relative h-6 w-11 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-color) ${isAcceptingMessages ? "bg-(--text-color)" : "bg-(--text-color)/25"
                            }`}
                    >
                        {/* {/* <span
                            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${isAcceptingMessages ? "translate-x-5" : "translate-x-0.5"
                                }`} */}
                        /> */}
                    </button>
                    <span className="text-sm font-medium">
                        Accept messages: {isAcceptingMessages ? "On" : "Off"}
                    </span>
                </div>

                <div className="my-6 border-t border-(--text-color)/15" />

                <div className="mb-4 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-lg font-semibold">
                        <MessageCircle size={19} aria-hidden="true" />
                        Your messages
                    </h2>
                    <button
                        type="button"
                        onClick={() => setMessages(initialMessages)}
                        aria-label="Refresh messages"
                        className="rounded-xl border border-(--text-color)/15 bg-white/60 p-2.5 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-color)"
                    >
                        <RefreshCw size={18} aria-hidden="true" />
                    </button>
                </div>

                {messages.length > 0 ? (
                    <div className="grid gap-4 md:grid-cols-2">
                        {messages.map((message) => (
                            <article
                                key={message.id}
                                className="relative min-h-36 rounded-2xl border border-(--text-color)/10 bg-white/75 p-5 pr-16 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <h3 className="text-lg font-bold leading-snug sm:text-xl">
                                    {message.content}
                                </h3>
                                <p className="mt-3 text-xs text-(--text-color)/65">{message.date}</p>
                                <button
                                    type="button"
                                    onClick={() => removeMessage(message.id)}
                                    aria-label="Delete message"
                                    className="absolute right-4 top-4 rounded-lg bg-(--highlight-color) p-2 text-(--text-color) transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-color)"
                                >
                                    <X size={18} aria-hidden="true" />
                                </button>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-(--text-color)/20 bg-white/40 px-6 py-12 text-center">
                        <MessageCircle className="mx-auto text-(--text-color)/50" size={28} aria-hidden="true" />
                        <p className="mt-3 font-semibold">No messages to show</p>
                        <p className="mt-1 text-sm text-(--text-color)/65">
                            Your new messages will appear here.
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Dashboard;
