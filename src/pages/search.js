import React from 'react'
import { graphql } from 'gatsby'
import Layout from '../components/layout'
import Search from '../components/Search'

const SearchPage = ({ data }) => {
  const posts = data.allMarkdownRemark.nodes.map(node => ({
    id: node.id,
    title: node.frontmatter.title,
    slug: node.fields.slug,
  }))
  const siteTitle = data.site.siteMetadata.title
  const categories = data.categoryList.group
  return (
    <Layout 
    title={siteTitle}
    categories={categories}
    >
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-4">Search Results</h1>
        <Search data={posts} />
      </div>
    </Layout>
  )
}

export const query = graphql`
    query {
      allMarkdownRemark {
        nodes {
          id
          fields {
            slug
          }
          frontmatter {
            title
          }
        }
      }

      categoryList: allMarkdownRemark {
        group(field: {frontmatter: {category: SELECT}}) {
          fieldValue
          totalCount
        }
      }

      site {
        siteMetadata {
          title
        }
      }
    }
`

export default SearchPage
