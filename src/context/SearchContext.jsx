import React, { createContext, useState, useMemo } from "react";
import decisions from "../data/decisions.json";

export const SearchContext = createContext();

export const SearchProvider = ({ children }) => {
  const allRules = useMemo(
    () =>
      Array.from(new Set(decisions.map((d) => d.rule).filter(Boolean))).sort(),
    []
  );
  const allTypes = useMemo(
    () =>
      Array.from(
        new Set(decisions.map((d) => d.decisionType).filter(Boolean))
      ).sort(),
    []
  );

  // filter so it doesn't include eviction applications by default
  let evictionRules = ["Rule66", "Rule 66", "Rule 109", "Rule109"];

  const [filterTerm, setFilterTerm] = useState("");
  const [hideRejected, setHideRejected] = useState(true);
  const [prsOnly, setPrsOnly] = useState(true);
  const [selectedRules, setSelectedRules] = useState(
    allRules.filter((rule) => !evictionRules.includes(rule))
  );
  const [selectedTypes, setSelectedTypes] = useState(allTypes);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [locationFilter, setLocationFilter] = useState("");

  return (
    <SearchContext.Provider
      value={{
        allRules,
        allTypes,
        filterTerm,
        setFilterTerm,
        hideRejected,
        setHideRejected,
        prsOnly,
        setPrsOnly,
        selectedRules,
        setSelectedRules,
        selectedTypes,
        setSelectedTypes,
        dateFrom,
        setDateFrom,
        dateTo,
        setDateTo,
        sortOrder,
        setSortOrder,
        showAdvanced,
        setShowAdvanced,
        locationFilter,
        setLocationFilter,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
};
