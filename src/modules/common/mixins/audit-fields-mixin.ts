/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Resolver, ResolveField, Parent } from '@nestjs/graphql';
import { User, UserProfile } from 'src/database/models';

export function AuditResolverMixin(EntityClass: any) {
  @Resolver(() => EntityClass)
  class BaseAuditResolver {
    /**
     * Resolves audit user → UserProfile for CreatedByUser / UpdatedByUser / DeletedByUser.
     * If User is already on the parent but Profile is missing, loads Profile and returns it
     * (never returns the User model itself).
     */
    async resolveAuditProfile(
      entity: any,
      relationName: 'CreatedByUser' | 'UpdatedByUser' | 'DeletedByUser',
    ): Promise<UserProfile | null> {
      const fkMap: Record<string, string> = {
        CreatedByUser: 'createdBy',
        UpdatedByUser: 'updatedBy',
        DeletedByUser: 'deletedBy',
      };
      const fk = fkMap[relationName];

      // 1) User relation already present on parent (eager-loaded or plain object)
      if (entity?.[relationName]) {
        return this.profileFromUser(entity[relationName]);
      }

      // 2) Sequelize parent: load user + profile via association
      if (entity && typeof entity.$get === 'function') {
        const user = await entity.$get(relationName, {
          attributes: ['id'],
          include: [{ model: UserProfile, as: 'Profile', paranoid: true }],
        });
        return this.profileFromUser(user);
      }

      // 3) Fallback: fetch by audit FK (createdBy / updatedBy / deletedBy)
      const userId = entity?.[fk];
      if (userId) {
        const user = await User.findByPk(userId, {
          attributes: ['id'],
          include: [{ model: UserProfile, as: 'Profile', paranoid: true }],
        });
        return this.profileFromUser(user);
      }

      return null;
    }

    /** Prefer existing Profile; if User is loaded without Profile, load it. */
    async profileFromUser(user: any): Promise<UserProfile | null> {
      if (!user) {
        return null;
      }

      if (user.Profile != null) {
        return user.Profile;
      }

      // User present but Profile not loaded (undefined) or needs fetch
      if (typeof user.$get === 'function') {
        const profile = await user.$get('Profile', { paranoid: true });
        return profile ?? null;
      }

      const userId = user.id;
      if (userId) {
        const profile = await UserProfile.findOne({
          where: { userId },
          paranoid: true,
        });
        return profile ?? null;
      }

      return null;
    }

    @ResolveField(() => UserProfile, { nullable: true })
    async CreatedByUser(@Parent() entity: any) {
      return this.resolveAuditProfile(entity, 'CreatedByUser');
    }

    @ResolveField(() => UserProfile, { nullable: true })
    async UpdatedByUser(@Parent() entity: any) {
      return this.resolveAuditProfile(entity, 'UpdatedByUser');
    }

    @ResolveField(() => UserProfile, { nullable: true })
    async DeletedByUser(@Parent() entity: any) {
      return this.resolveAuditProfile(entity, 'DeletedByUser');
    }
  }

  return BaseAuditResolver;
}
