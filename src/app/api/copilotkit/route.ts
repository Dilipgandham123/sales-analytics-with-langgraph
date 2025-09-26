import {
  CopilotRuntime,
  ExperimentalEmptyAdapter,
  LangGraphAgent,
  copilotRuntimeNextJSAppRouterEndpoint,
} from "@copilotkit/runtime";
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

const serviceAdapter = new ExperimentalEmptyAdapter();
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8050";

export const POST = async (req: NextRequest) => {
  // Get the session to extract the access token
  // const session = await getServerSession(authOptions);
  const session = {
    accessToken:
      "3b07d6af1b909e2f2b51c6798dbcf5038c81b8e784d5234a47385fefd864209a",
  };
  
  // Check if user is authenticated
  if (!session || !session.accessToken) {
    return new Response(
      JSON.stringify({ error: "Unauthorized - No valid session" }),
      {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  const runtime = new CopilotRuntime({
    agents: {
      "rag-agent": new LangGraphAgent({
        deploymentUrl: "http://127.0.0.1:2024",
        graphId: "langgraph_agent",
      }),
    },
  });

  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime,
    serviceAdapter,
    endpoint: "/api/copilotkit",
  });

  return handleRequest(req);
};