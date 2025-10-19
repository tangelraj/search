import React, { useEffect, useState, useMemo } from "react";

function SearchInput({ value, onChange }) {
  return (
    <div className="relative w-full md:w-96">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="🔍 Search users..."
        className="w-full px-5 py-3 text-gray-700 bg-white border border-gray-200 rounded-full shadow-md
                   focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent
                   transition-all duration-300 placeholder-gray-400"
      />
    </div>
  );
}

function UserCard({ user }) {
  return (
    <div
      className="bg-white rounded-2xl shadow-md p-5 border border-gray-100 hover:shadow-xl hover:-translate-y-1
                 transition-all duration-300 ease-in-out"
    >
      <div className="flex items-center gap-4">
        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-r from-indigo-400 to-purple-400 flex items-center justify-center text-white font-semibold">
          {user.name.charAt(0)}
        </div>
        <div>
          <h3 className="font-semibold text-gray-800 text-lg">{user.name}</h3>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>
      </div>
      <div className="mt-3 text-sm text-gray-600">
        <p>{user.phone}</p>
        <p className="text-xs text-gray-400 mt-1 italic">{user.company?.name}</p>
      </div>
    </div>
  );
}

export default function App() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch users
  useEffect(() => {
    let aborted = false;
    async function fetchUsers() {
      setLoading(true);
      try {
        const res = await fetch("https://jsonplaceholder.typicode.com/users");
        if (!res.ok) throw new Error("Network error");
        const data = await res.json();
        if (!aborted) setUsers(data);
      } catch (err) {
        if (!aborted) setError(err.message);
      } finally {
        if (!aborted) setLoading(false);
      }
    }
    fetchUsers();
    return () => {
      aborted = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.name, u.email, u.phone, u.company?.name]
        .filter(Boolean)
        .some((val) => val.toLowerCase().includes(q))
    );
  }, [users, query]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6 flex flex-col items-center">
      {/* HEADER */}
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
          🔍 Search Filter
        </h1>
        <p className="mt-2 text-gray-600 text-sm">
          Fetch users & filter them live with Tailwind CSS ✨
        </p>
      </header>

      {/* SEARCH BOX + COUNT */}
      <div className="flex flex-col md:flex-row items-center gap-4 mb-8">
        <SearchInput value={query} onChange={setQuery} />
        <div className="text-gray-700 text-sm font-medium">
          {filtered.length} {filtered.length === 1 ? "user" : "users"} found
        </div>
      </div>

      {/* RESULTS */}
      <div className="w-full max-w-5xl">
        {loading && (
          <div className="text-center py-10 text-gray-500 animate-pulse">
            Loading users...
          </div>
        )}
        {error && (
          <div className="text-center text-red-600 py-6">Error: {error}</div>
        )}
        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No users found for <span className="font-semibold">"{query}"</span>
          </div>
        )}
        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((u) => (
              <UserCard key={u.id} user={u} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
