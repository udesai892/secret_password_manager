import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { CryptoUtils } from "../utils/crypto";
import { toast } from "sonner";
import { Id } from "../../convex/_generated/dataModel";

interface PasswordFormProps {
  masterPassword: string;
  salt: string;
  editingPassword?: {
    _id: Id<"passwords">;
    title: string;
    website: string;
    username: string;
    notes?: string;
    category?: string;
  };
  onClose: () => void;
  onSuccess: () => void;
}

export function PasswordForm({ 
  masterPassword, 
  salt, 
  editingPassword, 
  onClose, 
  onSuccess 
}: PasswordFormProps) {
  const [formData, setFormData] = useState({
    title: editingPassword?.title || "",
    website: editingPassword?.website || "",
    username: editingPassword?.username || "",
    password: "",
    notes: editingPassword?.notes || "",
    category: editingPassword?.category || "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const addPassword = useMutation(api.passwords.addPassword);
  const updatePassword = useMutation(api.passwords.updatePassword);

  const generatePassword = () => {
    const newPassword = CryptoUtils.generatePassword(16, {
      includeUppercase: true,
      includeLowercase: true,
      includeNumbers: true,
      includeSymbols: true,
    });
    setFormData(prev => ({ ...prev, password: newPassword }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.password) {
      toast.error("Password is required");
      return;
    }

    setIsLoading(true);
    try {
      const encryptedPassword = await CryptoUtils.encryptPassword(
        formData.password,
        masterPassword,
        salt
      );

      if (editingPassword) {
        await updatePassword({
          passwordId: editingPassword._id,
          title: formData.title,
          website: formData.website,
          username: formData.username,
          encryptedPassword,
          notes: formData.notes || undefined,
          category: formData.category || undefined,
        });
        toast.success("Password updated successfully!");
      } else {
        await addPassword({
          title: formData.title,
          website: formData.website,
          username: formData.username,
          encryptedPassword,
          notes: formData.notes || undefined,
          category: formData.category || undefined,
        });
        toast.success("Password saved successfully!");
      }

      onSuccess();
      onClose();
    } catch (error) {
      toast.error("Failed to save password");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const strength = CryptoUtils.checkPasswordStrength(formData.password);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">
              {editingPassword ? "Edit Password" : "Add New Password"}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="pf-title" className="block text-sm font-medium text-gray-700 mb-1">
                Title *
              </label>
              <input
                id="pf-title"
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label htmlFor="pf-website" className="block text-sm font-medium text-gray-700 mb-1">
                Website
              </label>
              <input
                id="pf-website"
                type="url"
                value={formData.website}
                onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://example.com"
              />
            </div>

            <div>
              <label htmlFor="pf-username" className="block text-sm font-medium text-gray-700 mb-1">
                Username/Email
              </label>
              <input
                id="pf-username"
                type="text"
                value={formData.username}
                onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label htmlFor="pf-password" className="block text-sm font-medium text-gray-700 mb-1">
                Password *
              </label>
              <div className="relative">
                <input
                  id="pf-password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full px-3 py-2 pr-20 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-2 text-gray-400 hover:text-gray-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
              <div className="flex justify-between items-center mt-1">
                <button
                  type="button"
                  onClick={generatePassword}
                  className="text-sm text-blue-600 hover:text-blue-800"
                  aria-label="Generate strong password"
                >
                  Generate Strong Password
                </button>
              </div>
              {formData.password && (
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
                </div>
              )}
            </div>

            <div>
              <label htmlFor="pf-category" className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                id="pf-category"
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select category</option>
                <option value="Social">Social</option>
                <option value="Work">Work</option>
                <option value="Finance">Finance</option>
                <option value="Shopping">Shopping</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="pf-notes" className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                id="pf-notes"
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Additional notes..."
              />
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? "Saving..." : editingPassword ? "Update" : "Save"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
