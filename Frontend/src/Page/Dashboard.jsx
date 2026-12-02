import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, CalendarDays, Copy, LogOut, MessageCircle, RefreshCw, Trash2, X, Send } from "lucide-react";
import { showError, showSuccess } from "../components/ToastMessageBox.jsx";
import axios from "axios";

const API = "http://localhost:3000/api/auth";

const getErrorMessage = (error) =>
    error.response?.data?.message ||
    error.response?.data?.errors?.[0]?.msg ||
    error.message ||
    "Something went wrong";

const formatDate = (iso) =>
    new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const formatTime = (iso) =>
    new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });

const Dashboard = () => {
    const [userData, setUserData] = useState({});
    const [messageData, setMessageData] = useState([]);
    const [isAcceptingMessages, setIsAcceptingMessages] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isToggling, setIsToggling] = useState(false);
    const navigate = useNavigate();

    const shareLink = userData?.shareLink ?? "";

    const copyLink = async () => {
        if (!shareLink) return;
        try {
            await navigator.clipboard.writeText(shareLink);
            showSuccess("Your profile link has been copied.");
        } catch {
            showError("Unable to copy the profile link.");
        }
    };

    async function logout() {
        try {
            await axios.post(`http://localhost:3000/api/auth/logout`, null, { withCredentials: true });
            showSuccess("Logged out successfully");
            navigate("/");
        } catch (error) {
            showError(getErrorMessage(error));
        }
    }

    async function deleteAccount() {
        const confirmed = window.confirm(
            "Permanently delete your account and message history? This can't be undone."
        );
        if (!confirmed) return;

        try {
            await axios.delete(`http://localhost:3000/api/auth/delete-account`, { withCredentials: true });
            showSuccess("Account deleted successfully");
            navigate("/");
        } catch (error) {
            showError(getErrorMessage(error));
        }
    }

    async function getMe({ silent = true } = {}) {
        try {
            const response = await axios.get(`http://localhost:3000/api/auth/me`, { withCredentials: true });
            const user = response?.data?.user ?? {};
            const messages = response?.data?.messages ?? [];

            setUserData(user);
            // keep the toggle in sync with what the server says
            setIsAcceptingMessages(user.isAcceptingMessages ?? true);
            // hide soft-deleted messages, newest first
            setMessageData(
                messages
                    .filter((m) => !m.isDeleted)
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            );
            if (!silent) showSuccess("Messages refreshed");
        } catch (error) {
            showError(getErrorMessage(error));
        }
    }

    async function refreshMessages() {
        setIsRefreshing(true);
        await getMe({ silent: false });
        setIsRefreshing(false);
    }

    // NOTE: adjust this URL/method to match your backend route.
    async function toggleAcceptMessages() {
        if (isToggling) return;
        const nextValue = !isAcceptingMessages;

        setIsToggling(true);
        setIsAcceptingMessages(nextValue); // optimistic update

        try {
            await axios.patch(
                `http://localhost:3000/api/feedback/accept-messages`,
                { isAcceptingMessages: nextValue },
                { withCredentials: true }
            );
            setUserData((prev) => ({ ...prev, isAcceptingMessages: nextValue }));
            showSuccess(nextValue ? "You're now accepting messages." : "Messages are turned off.");
        } catch (error) {
            setIsAcceptingMessages(!nextValue); // roll back
            showError(getErrorMessage(error));
        } finally {
            setIsToggling(false);
        }
    }

    // NOTE: adjust this URL/method to match your backend route.
    async function deleteMessage(id) {
        const previous = messageData;
        setMessageData((current) => current.filter((m) => m._id !== id)); // optimistic

        try {
            await axios.delete(`http://localhost:3000/api/feedback/delete/${id}`, { withCredentials: true });
            showSuccess("Message deleted");
        } catch (error) {
            setMessageData(previous);
            showError(getErrorMessage(error));
        }
    }

    useEffect(() => {
        getMe();
    }, []);

    const focusRing =
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--highlight-color)";

    return (
        <div className="min-h-screen bg-(--background-color) text-(--text-color)">
            {/* Header */}
            <header className="bg-(--text-color) text-(--background-color) shadow-sm">
                <div className="mx-auto flex min-h-16 w-full max-w-5xl items-center justify-between gap-4 px-5 py-3">
                    <a href="/dashboard" className="text-xl font-bold tracking-tight sm:text-2xl">
                        True Feedback
                    </a>
                    <div className="flex items-center gap-2 sm:gap-4">
                        <p className="hidden max-w-48 truncate text-sm opacity-80 md:block">
                            Welcome, <span className="font-semibold opacity-100">{userData?.fullName}</span>
                        </p>
                        <button
                            type="button"
                            onClick={logout}
                            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg bg-(--background-color) px-3 py-2 text-sm font-semibold text-(--text-color) transition hover:opacity-90 sm:px-4 ${focusRing}`}
                        >
                            <LogOut size={16} aria-hidden="true" />
                            <span className="hidden sm:inline">Logout</span>
                        </button>
                        <button
                            type="button"
                            onClick={deleteAccount}
                            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-(--background-color)/40 px-3 py-2 text-sm font-semibold text-(--background-color) transition hover:bg-(--highlight-color) hover:text-(--text-color) sm:px-4 ${focusRing}`}
                        >
                            <Trash2 size={16} aria-hidden="true" />
                            <span className="hidden sm:inline">Delete account</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto w-full max-w-5xl px-5 pb-12 pt-10 sm:pt-12">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">User Dashboard</h1>

                {/* Settings panel: link + toggle */}
                <section
                    className="mt-6 rounded-2xl border border-(--text-color)/10 bg-white/60 p-5 shadow-sm"
                    aria-labelledby="share-link-heading"
                >
                    <h2 id="share-link-heading" className="mb-2 text-base font-semibold">
                        Copy your unique link
                    </h2>
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                            aria-label="Your profile link"
                            readOnly
                            value={shareLink}
                            className="min-w-0 flex-1 rounded-xl border border-(--text-color)/15 bg-white/80 px-4 py-3 text-sm text-(--text-color) outline-none"
                        />
                        <button
                            type="button"
                            onClick={copyLink}
                            disabled={!shareLink}
                            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-(--text-color) px-5 py-3 text-sm font-semibold text-(--background-color) transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
                        >
                            <Copy size={16} aria-hidden="true" />
                            Copy link
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate("/")}
                            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-(--text-color)/25 bg-white/70 px-5 py-3 text-sm font-semibold text-(--text-color) transition hover:bg-white ${focusRing}`}
                        >
                            <Send size={16} aria-hidden="true" />
                            Try sending
                        </button>
                    </div>

                    <div className="mt-5 flex items-center gap-3 border-t border-(--text-color)/10 pt-5">
                        <button
                            type="button"
                            role="switch"
                            aria-checked={isAcceptingMessages}
                            aria-label="Accept messages"
                            disabled={isToggling}
                            onClick={toggleAcceptMessages}
                            className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors disabled:cursor-wait disabled:opacity-70 ${focusRing} ${isAcceptingMessages ? "bg-(--text-color)" : "bg-(--text-color)/25"
                                }`}
                        >
                            <span
                                className={`absolute top-0.5 left-0 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${isAcceptingMessages ? "translate-x-5.5" : "translate-x-0.5"
                                    }`}
                            />
                        </button>
                        <div>
                            <p className="text-sm font-semibold">
                                Accept messages: {isAcceptingMessages ? "On" : "Off"}
                            </p>
                            <p className="text-xs text-(--text-color)/65">
                                {isAcceptingMessages
                                    ? "Anyone with your link can send you a message."
                                    : "Your link is paused. No new messages can be sent."}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Messages */}
                <div className="mb-4 mt-8 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-lg font-semibold">
                        <MessageCircle size={19} aria-hidden="true" />
                        Your messages
                        <span className="rounded-full bg-(--highlight-color) px-2.5 py-0.5 text-xs font-bold">
                            {messageData.length}
                        </span>
                    </h2>
                    <button
                        type="button"
                        onClick={refreshMessages}
                        disabled={isRefreshing}
                        aria-label="Refresh messages"
                        className={`cursor-pointer rounded-xl border border-(--text-color)/15 bg-white/60 p-2.5 transition hover:bg-white disabled:cursor-wait ${focusRing}`}
                    >
                        <RefreshCw size={18} aria-hidden="true" className={isRefreshing ? "animate-spin" : ""} />
                    </button>
                </div>

                {messageData.length > 0 ? (
                    <div className="grid gap-4 md:grid-cols-2">
                        {messageData.map((message) => (
                            <article
                                key={message._id}
                                className="group relative flex min-h-36 flex-col justify-between rounded-2xl border border-(--text-color)/10 border-l-4 border-l-(--highlight-color) bg-white/75 p-5 pr-16 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <h3 className="wrap-break-word text-lg font-bold leading-snug sm:text-xl">
                                    {message.content}
                                </h3>

                                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-(--text-color)/65">
                                    <span className="inline-flex items-center gap-1.5">
                                        <CalendarDays size={13} aria-hidden="true" />
                                        <time dateTime={message.createdAt}>{formatDate(message.createdAt)}</time>
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <Clock size={13} aria-hidden="true" />
                                        {formatTime(message.createdAt)}
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    aria-label="Delete message"
                                    onClick={() => deleteMessage(message._id)}
                                    className="absolute right-4 top-4 cursor-pointer rounded-lg bg-(--highlight-color) p-2 text-(--text-color) transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-color)"
                                >
                                    <X size={18} aria-hidden="true" />
                                </button>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-(--text-color)/20 bg-white/40 px-6 py-12 text-center">
                        <MessageCircle className="mx-auto text-(--text-color)/50" size={28} aria-hidden="true" />
                        <p className="mt-3 font-semibold">No messages yet</p>
                        <p className="mt-1 text-sm text-(--text-color)/65">
                            Share your link and new messages will show up here.
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Dashboard;