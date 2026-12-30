import { handleStaffUsers } from "../../../users/users.staff.controllers";
import { authorizeStaffRequest } from "@/app/api/(common)/middleware/authorize-staff.middleware";
import { handleStaffPasses } from "../../../passes/passes.controllers";
import { handleRequest } from "@/app/api/(common)/utils/request.utils";
import { handleFestivalStaff } from "../../../festival/festival.controllers";
import { handleVisitorStaff } from "../../../visitor/visitor.controllers";

const handleStaff = handleRequest([handleStaffUsers, handleStaffPasses, handleVisitorStaff, handleFestivalStaff], authorizeStaffRequest);

export { handleStaff as GET, handleStaff as POST, handleStaff as PATCH };
