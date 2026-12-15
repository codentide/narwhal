import { useAppStoreKey } from '@/store/use-app-store-keys'
import { matchesSettingsSearch } from '@/components/settings/search/settings-search'
import { matchesRepositoryIdentitySearch } from '@/components/settings/repository/identity/repository-identity-search'
import { isFolderRepo } from '../../../../shared/repository/repo-kind'
import type { Repo } from '../../../../shared/repository/repo-types'
import { BranchFormatSettingsSection } from './BranchFormatSettingsSection'
import { BRANCH_FORMAT_SEARCH_ENTRY } from './branch-format-settings'

/** Project settings' branch format, mounted beside RepositoryPane so that upstream file stays untouched. */
export function BranchFormatProjectSection({ repo }: { repo: Repo }): React.JSX.Element | null {
  const searchQuery = useAppStoreKey('settingsSearchQuery')
  const visible =
    !isFolderRepo(repo) &&
    (matchesRepositoryIdentitySearch(searchQuery, repo) ||
      matchesSettingsSearch(searchQuery, BRANCH_FORMAT_SEARCH_ENTRY))
  return visible ? (
    <div className="mb-8">
      <BranchFormatSettingsSection repo={repo} />
    </div>
  ) : null
}
