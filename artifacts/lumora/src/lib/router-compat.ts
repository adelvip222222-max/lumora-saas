// @ts-nocheck
import { useLocation, useRouter as useWouterRouter, useParams as useWouterParams } from "wouter";

export function useRouter() {
  const [, navigate] = useLocation();
  const wouterRouter = useWouterRouter();
  return {
    push: (url: string) => navigate(url),
    replace: (url: string) => navigate(url, { replace: true }),
    back: () => window.history.back(),
    forward: () => window.history.forward(),
    refresh: () => window.location.reload(),
    prefetch: () => {},
    pathname: window.location.pathname,
  };
}

export function usePathname() {
  const [location] = useLocation();
  return location;
}

export function useParams() {
  return useWouterParams();
}

export function useSearchParams(): [URLSearchParams, (params: URLSearchParams) => void] {
  const searchParams = new URLSearchParams(window.location.search);
  const setSearchParams = (params: URLSearchParams) => {
    const url = new URL(window.location.href);
    url.search = params.toString();
    window.history.pushState({}, "", url.toString());
  };
  return [searchParams, setSearchParams];
}
