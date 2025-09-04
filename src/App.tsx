import { useState } from "react";
import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { MasterPasswordSetup } from "./components/MasterPasswordSetup";
import { MasterPasswordLogin } from "./components/MasterPasswordLogin";
import { PasswordForm } from "./components/PasswordForm";
import { PasswordList } from "./components/PasswordList";
import { Toaster } from "sonner";

export default function App() {
  const [masterPassword, setMasterPassword] = useState<string>("");
  const [salt, setSalt] = useState<string>("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [editingPassword, setEditingPassword] = useState<any>(null);

  const loggedInUser = useQuery(api.auth.loggedInUser);
  const hasMasterPassword = useQuery(api.passwords.hasMasterPassword);

  const handleMasterPasswordSetup = (password: string, saltValue: string) => {
    setMasterPassword(password);
    setSalt(saltValue);
    setIsUnlocked(true);
  };

  const handleMasterPasswordLogin = (password: string, saltValue: string) => {
    setMasterPassword(password);
    setSalt(saltValue);
    setIsUnlocked(true);
  };

  const handleAddPassword = () => {
    setEditingPassword(null);
    setShowPasswordForm(true);
  };

  const handleEditPassword = (password: any) => {
    setEditingPassword(password);
    setShowPasswordForm(true);
  };

  const handleFormClose = () => {
    setShowPasswordForm(false);
    setEditingPassword(null);
  };

  const handleFormSuccess = () => {
    // Refresh will happen automatically due to Convex reactivity
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="text-2xl">🔐</div>
              <h1 className="text-xl font-bold text-gray-900">SecureVault</h1>
            </div>
            <Authenticated>
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600">
                  {loggedInUser?.email}
                </span>
                <SignOutButton />
              </div>
            </Authenticated>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Unauthenticated>
          <div className="max-w-md mx-auto">
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">🔐</div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">SecureVault</h2>
              <p className="text-gray-600">Your secure password manager</p>
            </div>
            <SignInForm />
          </div>
        </Unauthenticated>

        <Authenticated>
          {!isUnlocked ? (
            <div className="max-w-md mx-auto">
              {hasMasterPassword === false ? (
                <MasterPasswordSetup onSetup={handleMasterPasswordSetup} />
              ) : hasMasterPassword === true ? (
                <MasterPasswordLogin onLogin={handleMasterPasswordLogin} />
              ) : (
                <div className="flex justify-center items-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Your Passwords</h2>
                <button
                  onClick={handleAddPassword}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2"
                >
                  <span>➕</span>
                  <span>Add Password</span>
                </button>
              </div>

              <PasswordList
                masterPassword={masterPassword}
                salt={salt}
                onEdit={handleEditPassword}
              />

              {showPasswordForm && (
                <PasswordForm
                  masterPassword={masterPassword}
                  salt={salt}
                  editingPassword={editingPassword}
                  onClose={handleFormClose}
                  onSuccess={handleFormSuccess}
                />
              )}
            </div>
          )}
        </Authenticated>
      </main>

      <Toaster position="top-right" />
    </div>
  );
}
