<script setup>
import {
  VPTeamPage,
  VPTeamPageTitle,
  VPTeamPageSection,
  VPTeamMembers,
  VPHomeSponsors
} from 'vitepress-react/theme'
import { members, partners, sponsors } from './data'
</script>

## Markdown Section

Some paragraph text with a [link](https://example.com) and `inline code` to
verify how markdown content is styled in this variant.

- List item one
- List item two

<VPTeamPage>
  <VPTeamPageTitle
    title="Our Team"
    lead="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt."
  />
  <VPTeamMembers members={members.slice(0, 2)} />
  <VPTeamPageSection
    title="Partners"
    lead="Lorem ipsum dolor sit amet."
    members={<VPTeamMembers size="small" members={partners} />}
  />
</VPTeamPage>

<VPHomeSponsors
  message="Made possible by our generous sponsors"
  data={sponsors}
  actionText="Become a sponsor"
  actionLink="https://example.com"
/>

## After Components

Trailing markdown content after the components.
