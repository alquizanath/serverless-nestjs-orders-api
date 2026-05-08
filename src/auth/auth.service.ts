import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "crypto";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { JwtPayload } from "./types/jwt-payload.type";
import { StoredUser } from "./types/stored-user.type";

@Injectable()
export class AuthService {
  private readonly usersById = new Map<string, StoredUser>();
  private readonly userIdByEmail = new Map<string, string>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.seedDemoCustomer();
  }

  async register(registerDto: RegisterDto) {
    const normalizedEmail = this.normalizeEmail(registerDto.email);

    if (this.userIdByEmail.has(normalizedEmail)) {
      throw new ConflictException("Email already exists.");
    }

    const user: StoredUser = {
      id: randomUUID(),
      name: registerDto.name.trim(),
      email: normalizedEmail,
      passwordHash: this.hashPassword(registerDto.password),
      role: "customer",
      createdAt: new Date().toISOString(),
    };

    this.usersById.set(user.id, user);
    this.userIdByEmail.set(user.email, user.id);

    return this.createAuthResponse(user);
  }

  async login(loginDto: LoginDto) {
    const normalizedEmail = this.normalizeEmail(loginDto.email);
    const userId = this.userIdByEmail.get(normalizedEmail);

    if (!userId) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    const user = this.usersById.get(userId);

    if (!user || !this.verifyPassword(loginDto.password, user.passwordHash)) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    return this.createAuthResponse(user);
  }

  private async createAuthResponse(user: StoredUser) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  private seedDemoCustomer(): void {
    const demoEmail = this.normalizeEmail(
      this.configService.get<string>("DEMO_CUSTOMER_EMAIL", "nath@example.com"),
    );

    if (this.userIdByEmail.has(demoEmail)) {
      return;
    }

    const demoPassword = this.configService.get<string>(
      "DEMO_CUSTOMER_PASSWORD",
      "Password123!",
    );

    const demoUser: StoredUser = {
      id: "demo-customer-001",
      name: "Demo Customer",
      email: demoEmail,
      passwordHash: this.hashPassword(demoPassword),
      role: "customer",
      createdAt: new Date().toISOString(),
    };

    this.usersById.set(demoUser.id, demoUser);
    this.userIdByEmail.set(demoUser.email, demoUser.id);
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  private hashPassword(password: string): string {
    const salt = randomBytes(16).toString("hex");
    const passwordHash = scryptSync(password, salt, 64).toString("hex");

    return `${salt}:${passwordHash}`;
  }

  private verifyPassword(
    password: string,
    storedPasswordHash: string,
  ): boolean {
    const [salt, originalHash] = storedPasswordHash.split(":");

    if (!salt || !originalHash) {
      return false;
    }

    const passwordHash = scryptSync(password, salt, 64);
    const originalPasswordHash = Buffer.from(originalHash, "hex");

    if (passwordHash.length !== originalPasswordHash.length) {
      return false;
    }

    return timingSafeEqual(passwordHash, originalPasswordHash);
  }
}
