import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../lib/api";

export const AuthContext = createContext(null);

const AUTH_TOKEN_KEY = "ts-auth-token";

const toArray = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.savedCases)) return payload.savedCases;
  if (Array.isArray(payload?.comments)) return payload.comments;
  return [];
};

const getCaseRef = (item) => item?.caseRef || item?.case_ref || item?.reference || item;

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => window.localStorage.getItem(AUTH_TOKEN_KEY) || "");
  const [user, setUser] = useState(null);
  const [isLoadingUser, setIsLoadingUser] = useState(Boolean(token));
  const [savedCaseRefs, setSavedCaseRefs] = useState([]);

  const isAuthenticated = Boolean(token && user);

  const persistToken = (nextToken) => {
    if (!nextToken) {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
      setToken("");
      return;
    }
    window.localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
    setToken(nextToken);
  };

  const loadSavedCases = useCallback(async (authToken = token) => {
    if (!authToken) {
      setSavedCaseRefs([]);
      return [];
    }
    const payload = await apiRequest("/cases/saved", { token: authToken });
    const refs = toArray(payload).map(getCaseRef).filter(Boolean);
    setSavedCaseRefs(refs);
    return refs;
  }, [token]);

  const loadUser = useCallback(async (authToken = token) => {
    if (!authToken) {
      setUser(null);
      setSavedCaseRefs([]);
      setIsLoadingUser(false);
      return null;
    }
    setIsLoadingUser(true);
    try {
      const payload = await apiRequest("/auth/me", { token: authToken });
      setUser(payload?.user || payload?.data || payload);
      await loadSavedCases(authToken);
      return payload;
    } finally {
      setIsLoadingUser(false);
    }
  }, [loadSavedCases, token]);

  useEffect(() => {
    loadUser().catch(() => {
      persistToken("");
      setUser(null);
      setSavedCaseRefs([]);
      setIsLoadingUser(false);
    });
  }, [loadUser]);

  const signup = async ({ email, password, name }) => {
    const payload = await apiRequest("/auth/signup", {
      method: "POST",
      body: { email, password, name },
    });
    const nextToken = payload?.token || payload?.accessToken || payload?.data?.token;
    if (!nextToken) throw new Error("No token returned from signup");
    persistToken(nextToken);
    await loadUser(nextToken);
    return payload;
  };

  const login = async ({ email, password }) => {
    const payload = await apiRequest("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    const nextToken = payload?.token || payload?.accessToken || payload?.data?.token;
    if (!nextToken) throw new Error("No token returned from login");
    persistToken(nextToken);
    await loadUser(nextToken);
    return payload;
  };

  const logout = () => {
    persistToken("");
    setUser(null);
    setSavedCaseRefs([]);
  };

  const saveCase = async (caseRef) => {
    await apiRequest(`/cases/${encodeURIComponent(caseRef)}/save`, {
      method: "POST",
      token,
    });
    setSavedCaseRefs((current) => (current.includes(caseRef) ? current : [...current, caseRef]));
  };

  const unsaveCase = async (caseRef) => {
    await apiRequest(`/cases/${encodeURIComponent(caseRef)}/save`, {
      method: "DELETE",
      token,
    });
    setSavedCaseRefs((current) => current.filter((ref) => ref !== caseRef));
  };

  const toggleSaveCase = async (caseRef) => {
    if (savedCaseRefs.includes(caseRef)) {
      await unsaveCase(caseRef);
      return false;
    }
    await saveCase(caseRef);
    return true;
  };

  const listComments = async (caseRef) => {
    if (!token) return [];
    const payload = await apiRequest(`/cases/${encodeURIComponent(caseRef)}/comments`, {
      token,
    });
    return toArray(payload);
  };

  const createComment = async (caseRef, content) => {
    const payload = await apiRequest(`/cases/${encodeURIComponent(caseRef)}/comments`, {
      method: "POST",
      token,
      body: { content },
    });
    return payload?.comment || payload?.data || payload;
  };

  const updateComment = async (caseRef, commentId, content) => {
    const payload = await apiRequest(`/cases/${encodeURIComponent(caseRef)}/comments/${encodeURIComponent(commentId)}`, {
      method: "PATCH",
      token,
      body: { content },
    });
    return payload?.comment || payload?.data || payload;
  };

  const deleteComment = async (caseRef, commentId) => {
    await apiRequest(`/cases/${encodeURIComponent(caseRef)}/comments/${encodeURIComponent(commentId)}`, {
      method: "DELETE",
      token,
    });
  };

  const value = useMemo(() => ({
    token,
    user,
    isLoadingUser,
    isAuthenticated,
    savedCaseRefs,
    signup,
    login,
    logout,
    loadUser,
    loadSavedCases,
    saveCase,
    unsaveCase,
    toggleSaveCase,
    listComments,
    createComment,
    updateComment,
    deleteComment,
  }), [token, user, isLoadingUser, isAuthenticated, savedCaseRefs, loadUser, loadSavedCases]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
