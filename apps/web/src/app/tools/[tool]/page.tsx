import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Shell } from '@/components/Shell'
import { getTools } from '@/lib/cms'
import { breadcrumb, simpleMeta } from '@/lib/seo'
import { calculators, checkers, data, deadlines, fundingFinder } from '@/templates/tools'

const TOOLS = {
  'funding-finder': { title: 'Federal Funding Finder', description: 'Federal grants, loans, tax credits, wage subsidies and equity open to Canadian startups.', render: fundingFinder },
  deadlines: { title: 'Founder Deadlines', description: 'Federal tax, payroll, SR&ED and funding deadlines for Canadian startups, worked out for your fiscal year-end.', render: deadlines },
  calculators: { title: 'SR&ED and runway calculators', description: 'Estimate your SR&ED refundable tax credit, and how many months of runway you have.', render: calculators },
  checkers: { title: 'GST/HST and Growth Incentive checkers', description: 'Do you need to charge GST/HST, and could your shares qualify for the proposed Canada Growth Incentive?', render: checkers },
}
type Props = { params: Promise<{ tool: string }> }
const find = async ({ params }: Props) => {
  const { tool } = await params
  return Object.hasOwn(TOOLS, tool) ? { path: `/tools/${tool}/`, ...TOOLS[tool as keyof typeof TOOLS] } : null
}
export async function generateMetadata(props: Props): Promise<Metadata> {
  const t = await find(props)
  return t ? simpleMeta(t.title, t.path, t.description) : {}
}
export default async function Page(props: Props) {
  const t = await find(props)
  if (!t) notFound()
  const d = await getTools()
  return <Shell html={data(d) + t.render(d)} active="/tools/" scripts={[`/assets/tools.js?v=${process.env.ASSET_VERSION}`]} jsonld={[breadcrumb(['Founder tools', '/tools/'], [t.title, t.path])]} />
}
