import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { CryptoUtils } from "../utils/crypto";
import { toast } from "sonner";

interface MasterPasswordSetupProps {
  onSetup: (masterPassword: string, salt: string) => void;
}

export function MasterPasswordSetup({ onSetup }: MasterPasswordSetupProps) {
  const [masterPassword, setMasterPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const setMasterPasswordMutation = useMutation(api.passwords.setMasterPassword);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (masterPassword !== confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }

    if (masterPassword.length < 8) {
      toast.error("Master password must be at least 8 characters long");
      return;
    }

    const strength = CryptoUtils.checkPasswordStrength(masterPassword);
    if (strength.score < 4) {
      toast.error("Please use a stronger master password");
      return;
    }

    setIsLoading(true);
    try {
      const salt = CryptoUtils.generateSalt();
      const hashedPassword = await CryptoUtils.hashPassword(masterPassword, salt);
      
      await setMasterPasswordMutation({
        hashedMasterPassword: hashedPassword,
        salt: salt,
      });

      toast.success("Master password set successfully!");
      onSetup(masterPassword, salt);
    } catch (error) {
      toast.error("Failed to set master password");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const strength = CryptoUtils.checkPasswordStrength(masterPassword);

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-center mb-6">Set Master Password</h2>
      <p className="text-gray-600 text-sm mb-6 text-center">
        Your master password encrypts all your stored passwords. Choose a strong password you'll remember.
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
          />
          {masterPassword && (
            <div className="mt-2">
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded ${
                      i <= strength.score
                        ? strength.score <= 2
                          ? "bg-red-500"
                          : strength.score <= 4
                          ? "bg-yellow-500"
                          : "bg-green-500"
                        : "bg-gray-200"
                    }`}
                  />
                ))}
              </div>
              {strength.feedback.length > 0 && (
                <ul className="text-xs text-gray-600 mt-1">
                  {strength.feedback.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
            Confirm Master Password
          </label>
          <input
            type="password"
            id="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || masterPassword !== confirmPassword || strength.score < 4}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Setting up..." : "Set Master Password"}
        </button>
      </form>
    </div>
  );
}
