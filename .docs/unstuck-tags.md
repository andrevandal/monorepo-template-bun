# Unstuck Tags

## Step 1: Find the Stuck PR

Search your repository for pull requests with the label autorelease: pending. It's very likely the latest release pull request.

```bash
# In GitHub UI, search:
is:pr label:"autorelease: pending" is:merged
```

## Step 2: Create the Missing Tag

Since the PR was merged but never tagged, you need to manually create the release tag:

1. Find the merge commit SHA from the merged release PR
2. Create a tag for that commit:

```bash
# Example: if the version was 1.2.0
git tag v1.2.0 <merge-commit-sha>
git push origin v1.2.0
```

For monorepo with components, use the appropriate tag format (e.g., `hello-v1.0.0` if using `include-component-in-tag`).

## Step 3: Update the Label

Once the tag is created:

1. Remove the `autorelease: pending` label from the PR
2. Add the `autorelease: tagged` label to the PR

## Step 4: Re-run Release-Please

Now re-run your release-please workflow. It should work normally again.
