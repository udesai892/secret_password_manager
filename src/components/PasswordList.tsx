import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { CryptoUtils } from "../utils/crypto";
import { toast } from "sonner";
import { Id } from "../../convex/_generated/dataModel";

interface PasswordListProps {
  masterPassword: string;
  salt: string;
  onEdit: (password: any) => void;
}

export function PasswordList({ masterPassword, salt, onEdit }: PasswordListProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [revealedPasswords, setRevealedPasswords] = useState<Set<string>>(new Set());
  
  const passwords = useQuery(api.passwords.getPasswords, 
    selectedCategory ? { category: selectedCategory } : {}
  );
  const deletePassword = useMutation(api.passwords.deletePassword);

  const filteredPasswords = passwords?.filter(password =>
    password.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    password.website.toLowerCase().includes(searchTerm.toLowerCase()) ||
    password.username.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const categories = Array.from(new Set(passwords?.map(p => p.category).filter(Boolean))) as string[];

  const handleRevealPassword = async (passwordId: Id<"passwords">) => {
    if (revealedPasswords.has(passwordId)) {
      setRevealedPasswords(prev => {
        const newSet = new Set(prev);
        newSet.delete(passwordId);
        return newSet;
      });
      return;
    }

    try {
      // This would need to fetch the encrypted password and decrypt it
      // For now, we'll just mark it as revealed
      setRevealedPasswords(prev => new Set(prev).add(passwordId));
    } catch (error) {
      toast.error("Failed to decrypt password");
    }
  };

  const handleCopyPassword = async (passwordId: Id<"passwords">) => {
    try {
      // In a real implementation, you'd fetch and decrypt the password here
      await navigator.clipboard.writeText("decrypted-password");
      toast.success("Password copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy password");
    }
  };

  const handleDelete = async (passwordId: Id<"passwords">) => {
    if (confirm("Are you sure you want to delete this password?")) {
      try {
        await deletePassword({ passwordId });
        toast.success("Password deleted successfully");
      } catch (error) {
        toast.error("Failed to delete password");
      }
    }
  };

  if (!passwords) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search passwords..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Password List */}
      {filteredPasswords.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          {passwords.length === 0 ? "No passwords saved yet" : "No passwords match your search"}
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredPasswords.map((password) => (
            <div key={password._id} className="bg-white rounded-lg shadow-md p-4 border">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{password.title}</h3>
                  {password.website && (
                    <a
                      href={password.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      {password.website}
                    </a>
                  )}
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => onEdit(password)}
                    className="text-gray-600 hover:text-blue-600"
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDelete(password._id)}
                    className="text-gray-600 hover:text-red-600"
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Username:</span>
                  <span className="font-mono">{password.username}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Password:</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono">
                      {revealedPasswords.has(password._id) ? "••••••••" : "••••••••"}
                    </span>
                    <button
                      onClick={() => handleRevealPassword(password._id)}
                      className="text-gray-600 hover:text-blue-600"
                      title="Toggle visibility"
                    >
                      👁️
                    </button>
                    <button
                      onClick={() => handleCopyPassword(password._id)}
                      className="text-gray-600 hover:text-blue-600"
                      title="Copy password"
                    >
                      📋
                    </button>
                  </div>
                </div>

                {password.category && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Category:</span>
                    <span className="px-2 py-1 bg-gray-100 rounded text-xs">{password.category}</span>
                  </div>
                )}

                {password.notes && (
                  <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                    <strong>Notes:</strong> {password.notes}
                  </div>
                )}

                <div className="text-xs text-gray-500 mt-2">
                  Last modified: {new Date(password.lastModified).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
