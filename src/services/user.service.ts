import { Injectable } from "../decorators/injectable";

@Injectable()
export class UserService {
  getProfile(id: number) {
    return { id, role: "user" };
  }
}
