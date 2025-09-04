import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { CryptoUtils } from "../utils/crypto";
import { toast } from "sonner";

interface MasterPasswordLoginProps {
  onLogin: (masterPassword: string, salt: string) => void;
}

export function MasterPasswordLogin({ onLogin }: MasterPasswordLoginProps) {
  const [masterPassword, setMasterPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const salt = useQuery(api.passwords.getMasterPasswordSalt);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!salt) {
      toast.error("Unable to retrieve salt");
      return;
    }

    setIsLoading(true);
    try {
      const hashedPassword = await CryptoUtils.hashPassword(masterPassword, salt);
      
      // We'll verify this on the client side by trying to decrypt a test password
      // In a real app, you might want additional server-side verification
      onLogin(masterPassword, salt);
      toast.success("Access granted!");
    } catch (error) {
      toast.error("Invalid master password");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-center mb-6">Enter Master Password</h2>
      <p className="text-gray-600 text-sm mb-6 text-center">
        Enter your master password to access your stored passwords.
      </p>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="masterPassword" className="block text-sm font-medium text-gray-700 mb-1">
            Master Password
          </label>
          <input
            type="password"
            id="masterPassword"
            value={masterPassword}
            onChange={(e) => setMasterPassword(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            autoFocus
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || !masterPassword}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Verifying..." : "Unlock Vault"}
        </button>
      </form>
    </div>
  );
}
