import { useState } from "react";
import { toast } from "sonner";

const useFetch = (cb) => {
  const [data, setData] = useState(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fn = async (...args) => {
    setLoading(true);
    setError(null);
    setData(undefined);

    try {
      const response = await cb(...args);
      console.log("useFetch response:", response);
      setData(response);
      setError(null);
      return response;
    } catch (error) {
      const errorMessage = error?.message || "An error occurred";
      setError(error);
      console.error("useFetch error:", error);
      // Don't toast here - let the caller handle it
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, fn, setData };
};

export default useFetch;
