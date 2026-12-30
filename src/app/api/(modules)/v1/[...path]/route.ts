import { handleUserAuth } from "../users/users.controllers";
import { handleGuestPasses } from "../passes/passes.controllers";
import { handleRequest } from "@/app/api/(common)/utils/request.utils";
import { getPublicFestival } from "../festival/festival.controllers";
import { getFoundItems, postVisitorForm } from "../visitor/visitor.controllers";

export const GET = handleRequest([handleUserAuth, handleGuestPasses, getPublicFestival, getFoundItems]);
export const POST = handleRequest([handleUserAuth, handleGuestPasses, postVisitorForm]);
