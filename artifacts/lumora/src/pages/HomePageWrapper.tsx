// @ts-nocheck
import { useEffect, useState } from "react";
import { HomeLanding } from "@/components/marketing/home-landing";
import { getPublicPlansAction } from "@/actions/plans";

export default function HomePageWrapper() {
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    getPublicPlansAction()
      .then((result) => {
        if (result?.success && result?.data) setPlans(result.data);
      })
      .catch(() => {});
  }, []);

  return <HomeLanding plans={plans} />;
}
