import React from "react";

import Company from "./company/company";

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <Company slug={(await params).slug} />;
}
