import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface LoginComponentProps {
  users: User[];
  onLogin: (user: User) => void;
  addUser: (user: Omit<User, 'id'>) => void;
  role: UserRole;
  onBack: () => void;
}

const LoginComponent: React.FC<LoginComponentProps> = ({ users, onLogin, addUser, role, onBack }) => {
  const { t } = useLanguage();
  const [isLoginView, setIsLoginView] = useState(true);
  
  // Login state
  const [loginMobile, setLoginMobile] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  
  // Signup state
  const [signupName, setSignupName] = useState('');
  const [signupMobile, setSignupMobile] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupError, setSignupError] = useState('');
  const [signupSuccess, setSignupSuccess] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const user = users.find(
      (u) => u.mobile === loginMobile && u.password === loginPassword && u.role === role
    );

    if (user) {
      onLogin(user);
    } else {
      setLoginError(t('invalidCredentials'));
    }
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError('');
    setSignupSuccess('');

    if(users.some(u => u.mobile === signupMobile)) {
        setSignupError(t('mobileExists'));
        return;
    }
    
    let username = '';
    let successMessage = '';

    if (role === UserRole.Admin) {
        username = `${signupName.split(' ')[0].toLowerCase()}_${Math.floor(100 + Math.random() * 900)}`;
        successMessage = t('adminSignUpSuccess', { username });
    } else { // Citizen
        username = signupMobile;
        successMessage = t('signUpSuccess');
    }

    const newUser: Omit<User, 'id'> = {
        name: signupName,
        username: username,
        password: signupPassword,
        role: role,
        mobile: signupMobile,
    };

    addUser(newUser);
    setSignupSuccess(successMessage);

    setTimeout(() => {
        setIsLoginView(true);
        setSignupError('');
        setSignupSuccess('');
        // Reset fields
        setSignupName('');
        setSignupMobile('');
        setSignupPassword('');
    }, 4000);
  }

  const setDemoCredentials = () => {
    if (role === UserRole.Citizen) {
        setLoginMobile('9876543210');
        setLoginPassword('password');
    } else {
        setLoginMobile('9999999999');
        setLoginPassword('admin');
    }
  }
  
  const inputStyles = "mt-1 appearance-none block w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-secondary focus:border-secondary sm:text-sm";

  const renderLogin = () => (
    <form onSubmit={handleLogin} className="space-y-6">
      <div>
        <label htmlFor="login-mobile" className="block text-sm font-medium text-gray-700">{t('mobileNumber')}</label>
        <input id="login-mobile" type="tel" required value={loginMobile} onChange={(e) => setLoginMobile(e.target.value)} className={inputStyles} />
      </div>
      <div>
        <label htmlFor="login-password" className="block text-sm font-medium text-gray-700">{t('password')}</label>
        <input id="login-password" type="password" required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} className={inputStyles} />
      </div>
      {loginError && <p className="text-sm text-red-600">{loginError}</p>}
      <div>
        <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">{t('signIn')}</button>
      </div>
      <div className="text-center text-sm">
        <button type="button" onClick={setDemoCredentials} className="font-medium text-secondary hover:text-blue-700">{t('useDemoAccount')}</button>
      </div>
    </form>
  );

  const renderSignup = () => (
     <form onSubmit={handleSignup} className="space-y-4">
        <input type="text" placeholder={t('fullName')} required value={signupName} onChange={e => setSignupName(e.target.value)} className={inputStyles} />
        <input type="tel" placeholder={t('mobileNumber')} required value={signupMobile} onChange={e => setSignupMobile(e.target.value)} className={inputStyles} />
        <input type="password" placeholder={t('password')} required value={signupPassword} onChange={e => setSignupPassword(e.target.value)} className={inputStyles} />
        {signupError && <p className="text-sm text-red-600">{signupError}</p>}
        {signupSuccess && <p className="text-sm text-green-600">{signupSuccess}</p>}
        <div>
            <button type="submit" className="w-full flex justify-center py-2 px-4 border rounded-md shadow-sm text-white bg-secondary hover:bg-blue-700">{t('signUp')}</button>
        </div>
     </form>
  );

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
         <button onClick={onBack} className="text-sm text-secondary hover:text-blue-700 flex items-center mb-4 group">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            {t('backToSelection')}
        </button>
        <h2 className="text-center text-3xl font-extrabold text-gray-900">
          {t('samadhan')} - {role === UserRole.Citizen ? t('citizen') : t('admin')} {isLoginView ? t('login') : t('signUp')}
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-lg sm:rounded-lg sm:px-10">
          {isLoginView ? renderLogin() : renderSignup()}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-300" /></div>
              <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-gray-500">
                {isLoginView ? t('dontHaveAccount') : t('alreadyHaveAccount')}
              </span></div>
            </div>
            <div className="mt-6">
                <button onClick={() => setIsLoginView(!isLoginView)} className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50">
                    {isLoginView ? t('signUp') : t('signIn')}
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginComponent;