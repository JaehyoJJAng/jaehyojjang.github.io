import * as React from "react"
import { Link, graphql } from "gatsby"
import Layout from "../components/layout"
import Seo from "../components/seo"
import "../tailwind.css"
import PostCalender from "../components/calender/PostCalender"
import { useState, useEffect } from "react"

const BlogIndex = ({ data, location }) => {
  const siteTitle = data.site.siteMetadata?.title || `Title`
  const essayPosts = data.essay.nodes;
  const sharePosts = data.share.nodes;
  const solutionPosts = data.solution.nodes;
  const posts = data.allMarkdownRemark.nodes;

  const categories = data.categoryList.group
  const sections = data.sectionList.group;

  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    setCurrentDate(new Date());
  }, []);

  const getPosts = (section) => {
    if (section === "ETC") return essayPosts;
    if (section === "지식 공유") return sharePosts;
    if (section === "트러블슈팅") return solutionPosts;
  }

  const isToday = (date) => {
    const compare = new Date(date);
    return currentDate.getFullYear() === compare.getFullYear()
      && currentDate.getMonth() === compare.getMonth()
      && currentDate.getDate() === compare.getDate();
  }

  return (
    <>
      <Seo title={`메인 홈`} />{" "}
      <Layout location={location} title={siteTitle} sections={sections} categories={categories}>
        <PostCalender posts={posts} />
        <div className="flex flex-col gap-y-16 mt-8">
          {sections.map(section => (
            <div className="mb-4" key={section.fieldValue}>
              <Link to={section.fieldValue} itemProp="url">
                <div className="max-w-[200px] mx-auto font-bold text-center border-b-2 border-black px-2 mb-8 text-2xl">{section.fieldValue}</div>
              </Link>
              <div>
                {getPosts(section.fieldValue)?.map(post => (
                  <Link to={post.fields.slug} itemProp="url" key={post.fields.slug}>
                    <p className="max-w-[800px] w-full flex gap-2 justify-between border-b px-1 hover:bg-slate-50">
                      <span className="truncate">{isToday(post.frontmatter.date) ? '🎈 ' : ''}{post.frontmatter.title}</span>
                      <span className="bg-sub text-white rounded-full break-keep text-sm px-2 my-auto">{post.frontmatter.category}</span>
                    </p>
                  </Link>
                ))}
                <Link to={section.fieldValue} itemProp="url">
                  <div className="mt-2 bg-shadow h-[1.5em] rounded-md text-point hover:bg-sub">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 mx-auto">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </div>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </Layout >
    </>
  )
}

export default BlogIndex

export const pageQuery = graphql`
  {
    site {
      siteMetadata {
        title
      }
    }
    categoryList: allMarkdownRemark {
      group(field: {frontmatter: {category: SELECT}}) {
        fieldValue
        totalCount
      }
    }
    sectionList: allMarkdownRemark {
      group(field: {frontmatter: {section: SELECT}}) {
        fieldValue
        totalCount
      }
    }
    essay: allMarkdownRemark(
      sort: {frontmatter: {date: DESC}}
      filter: {frontmatter: {section: {eq: "ETC"}}}
      limit: 5
    ) {
      nodes {
        fields {
          slug
        }
        frontmatter {
          date(formatString: "YYYY-MM-DD")
          title
          description
          category
        }
      }
    }
    share: allMarkdownRemark(
      sort: {frontmatter: {date: DESC}}
      filter: {frontmatter: {section: {eq: "지식 공유"}}}
      limit: 5
    ) {
      nodes {
        fields {
          slug
        }
        frontmatter {
          date(formatString: "YYYY-MM-DD")
          title
          description
          category
        }
      }
    }
    solution: allMarkdownRemark(
      sort: {frontmatter: {date: DESC}}
      filter: {frontmatter: {section: {eq: "트러블슈팅"}}}
      limit: 5
    ) {
      nodes {
        fields {
          slug
        }
        frontmatter {
          date(formatString: "YYYY-MM-DD")
          title
          description
          category
        }
      }
    }
    allMarkdownRemark(sort: {frontmatter: {date: DESC}}) {
      nodes {
        excerpt
        fields {
          slug
        }
        frontmatter {
          date(formatString: "MMMM DD, YYYY")
          title
          description
          thumbnailImg {
            childImageSharp {
              fluid(maxWidth: 800) {
                ...GatsbyImageSharpFluid
              }
            }
          }
          section
          category
          tags
        }
      }
    }
  }
`
